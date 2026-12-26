
import express from "express";
import ws from "ws";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import { createClient } from "@supabase/supabase-js";
import {
  descriptionSchema,
  workloadSchema,
} from "./validation.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Supabase connection
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  {
    realtime: {
      transport: ws,
    },
  }
);
// Groq AI connection
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
}));app.use(express.json({ limit: "10kb" }));

// Limit lead submissions to 5 requests per 15 minutes per IP.
const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many submissions. Please try again after 15 minutes.",
  },
});
// Validate lead submission
const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(100).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  monthly_spend: z.string().trim().max(50).optional().default(""),
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Meterline backend is running.",
  });
});

// AI workload analysis
app.post("/api/analyze", async (req, res) => {
  const validation = descriptionSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Please provide a description between 20 and 3000 characters.",
    });
  }

  if (!process.env.GROQ_API_KEY) {
    return res.status(503).json({
      success: false,
      message: "Groq API key is not configured.",
    });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `
You are Meterline's workload analysis assistant.

Convert the user's plain-English description into a structured
LLM workload.

Return ONLY a valid JSON object with these exact fields:
{
  "provider": string or null,
  "model": string or null,
  "requests": number or null,
  "inputTokens": number or null,
  "outputTokens": number or null,
  "taskType": string or null,
  "quality": "Budget", "Balanced", "High", or null,
  "cacheShare": number or null,
  "batchShare": number or null
}

Rules:
- Do not invent missing information.
- Use null when a value is not provided or cannot be reasonably estimated.
- requests means monthly requests.
- inputTokens and outputTokens mean average tokens per request.
- cacheShare and batchShare must be percentages from 0 to 100.
- quality must be Budget, Balanced, or High.
- If the user describes customer support, use Customer support as taskType.
- Do not include explanations or Markdown.
          `,
        },
        {
          role: "user",
          content: validation.data.description,
        },
      ],
      response_format: {
        type: "json_object",
      },
      temperature: 0.2,
      max_completion_tokens: 500,
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("The AI returned an empty response.");
    }

    const parsedJSON = JSON.parse(content);
    const workloadValidation = workloadSchema.safeParse(parsedJSON);

    if (!workloadValidation.success) {
      console.error("Invalid AI workload:", workloadValidation.error);

      return res.status(422).json({
        success: false,
        message: "AI returned an invalid workload. Please try again.",
      });
    }

    return res.json({
      success: true,
      workload: workloadValidation.data,
    });

  } catch (error) {
    console.error("AI analysis failed:", error.message);

    const status =
      error.status === 429 ? 429 :
      error.status === 401 ? 401 : 500;

    return res.status(status).json({
      success: false,
      message:
        status === 429
          ? "Groq API rate limit reached. Please try again later."
          : status === 401
          ? "Groq API key is invalid. Please check your configuration."
          : "Unable to analyze the workload. Please try again.",
    });
  }
});

// Lead capture API
app.post("/api/leads", leadLimiter, async (req, res) => {
  const validation = leadSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address and lead details.",
    });
  }

  try {
    const lead = {
      email: validation.data.email.toLowerCase(),
      company: validation.data.company,
      role: validation.data.role,
      monthly_spend: validation.data.monthly_spend,
    };

    const { data, error } = await supabase
      .from("leads")
      .insert([lead])
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          success: false,
          message: "This email address is already registered.",
        });
      }

      console.error("Supabase lead error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to save your details. Please try again.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Thank you! Your details have been saved.",
      leadId: data.id,
    });

  } catch (error) {
    console.error("Lead submission failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});


// ==========================================
// PUBLIC REPORT SHARING API
// ==========================================

// Limit report creation requests.
const reportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many reports created. Please try again later.",
  },
});

// Validate report data.
const reportSchema = z.object({
  workload: z.object({
    provider: z.string().max(100),
    model: z.string().max(100),
    requests: z.number().nonnegative(),
    inputTokens: z.number().nonnegative(),
    outputTokens: z.number().nonnegative(),
    taskType: z.string().max(200),
    quality: z.string().max(50),
    cacheShare: z.number().min(0).max(100),
    batchShare: z.number().min(0).max(100),
    committedCapacity: z.boolean(),
  }),
  result: z.object({
    provider: z.string(),
    model: z.string(),
    totalCost: z.number(),
    pricingStatus: z.string(),
    notes: z.array(z.string()),
  }),
  comparisons: z.array(
    z.object({
      modelId: z.string(),
      model: z.string(),
      provider: z.string(),
      monthlyCost: z.number(),
      monthlySavings: z.number(),
      savingsPercent: z.number(),
      isCheaper: z.boolean(),
      pricingStatus: z.string(),
      notes: z.array(z.string()),
      qualityTier: z.enum(["budget", "balanced", "high"]),
    })
  ),
  optimization: z.object({
    baselineCost: z.number(),
    batchSavings: z.number(),
    cachingSavings: z.number(),
    currentModelOptimizedCost: z.number(),
    bestAlternativeModel: z.string().nullable(),
    modelSwitchSavings: z.number(),
    committedCapacitySavings: z.number(),
    committedCapacityDiscountRate: z.number(),
    costBeforeCommittedCapacity: z.number(),
    finalOptimizedCost: z.number(),
    totalMonthlySavings: z.number(),
    annualSavings: z.number(),
  }),
});

// Create a public report.
app.post("/api/reports", reportLimiter, async (req, res) => {
  const validation = reportSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid report data.",
    });
  }

  try {
    // Save only approved report fields.
    // Email and company information are never included.
    const { data, error } = await supabase
      .from("reports")
      .insert([
        {
          report_data: validation.data,
        },
      ])
      .select("id")
      .single();

    if (error) {
      console.error("Report save error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to create report.",
      });
    }

    return res.status(201).json({
      success: true,
      reportId: data.id,
      message: "Report created successfully.",
    });
  } catch (error) {
    console.error("Report creation failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
});

// Retrieve a public report.
app.get("/api/reports/:id", async (req, res) => {
  const reportId = req.params.id;

  if (
    typeof reportId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reportId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid report ID.",
    });
  }

  try {
    const { data, error } = await supabase
      .from("reports")
      .select("id, report_data, created_at")
      .eq("id", reportId)
      .maybeSingle();

    if (error) {
      console.error("Report retrieval error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to retrieve report.",
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    return res.json({
      success: true,
      report: {
        id: data.id,
        ...data.report_data,
        createdAt: data.created_at,
      },
    });
  } catch (error) {
    console.error("Report retrieval failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
});

// Start backend server
app.listen(PORT, () => {
  console.log(`Meterline backend running at http://localhost:${PORT}`);
});
