import { useState } from "react";
import {
  CheckCircle2,
  TrendingDown,
  Sparkles,
} from "lucide-react";

import WorkloadForm, { type WorkloadData } from "./WorkloadForm";
import AIIntake from "./AIIntake";

import {
  calculateBaselineCost,
  compareModelsByPrice,
  calculateOptimizationBreakdown,
  formatUSD,
  type CostResult,
  type ModelComparison,
  type OptimizationBreakdown,
} from "./costEngine";

import "./App.css";
import PublicReport from "./PublicReport";

// API URL from .env.local
const API_BASE_URL =
import.meta.env.VITE_API_URL || "http://localhost:5000";

interface AIWorkload {
  provider: string | null;
  model: string | null;
  requests: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  taskType: string | null;
  quality: "Budget" | "Balanced" | "High" | null;
  cacheShare: number | null;
  batchShare: number | null;
}
function Dashboard() {
  const [result, setResult] = useState<CostResult | null>(null);
  const [currentWorkload, setCurrentWorkload] =
  useState<WorkloadData | null>(null);

const [shareLoading, setShareLoading] = useState(false);
const [shareError, setShareError] = useState("");
const [shareUrl, setShareUrl] = useState("");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState<AIWorkload | null>(null);

  const [appliedAIData, setAppliedAIData] =
    useState<Partial<WorkloadData> | null>(null);

  const [comparisons, setComparisons] = useState<ModelComparison[]>([]);

  const [optimization, setOptimization] =
    useState<OptimizationBreakdown | null>(null);

  const [error, setError] = useState("");

  // Lead form states
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadRole, setLeadRole] = useState("");
  const [leadSpend, setLeadSpend] = useState("");

  const [leadLoading, setLeadLoading] = useState(false);
  const [leadMessage, setLeadMessage] = useState("");
  const [leadError, setLeadError] = useState("");

  // Show only the three cheapest alternatives that save money.
  const topRecommendations = comparisons
    .filter((item) => item.isCheaper)
    .slice(0, 3);

  // Calculate workload costs
  const handleCalculate = (workload: WorkloadData) => {
    try {
      const calculation = calculateBaselineCost(workload);
      const alternatives = compareModelsByPrice(workload);
      const breakdown = calculateOptimizationBreakdown(workload);

      setResult(calculation);
setComparisons(alternatives);
setOptimization(breakdown);
setCurrentWorkload(workload);
setShareUrl("");
setShareError("");
setError("");

      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to calculate cost."
      );

      setResult(null);
      setComparisons([]);
      setOptimization(null);
    }
  };

const handleShareReport = async () => {
  if (!currentWorkload || !result || !optimization) {
    setShareError("Please calculate your workload first.");
    return;
  }

  setShareLoading(true);
  setShareError("");

  try {
    const response = await fetch(`${API_BASE_URL}/api/reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        workload: currentWorkload,
        result,
        comparisons,
        optimization,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to create report.");
    }

    const url = `${window.location.origin}/report/${data.reportId}`;

    setShareUrl(url);

    await navigator.clipboard.writeText(url);
  } catch (err) {
    setShareError(
      err instanceof Error
        ? err.message
        : "Unable to create or copy the report link."
    );
  } finally {
    setShareLoading(false);
  }
};


  // AI workload analysis
  const handleAIAnalyze = async (description: string) => {
    setAiLoading(true);
    setAiError("");
    setAiResult(null);
    setAppliedAIData(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ description }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to analyze workload."
        );
      }

      setAiResult(data.workload);
    } catch (err) {
      console.error("AI analysis error:", err);

      setAiError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Transfer AI-extracted values into the manual form.
  const handleUseAIWorkload = () => {
    if (!aiResult) return;

    setAppliedAIData({
      provider: aiResult.provider ?? "OpenAI",
      model: aiResult.model ?? "gpt-4o",
      requests: aiResult.requests ?? 50000,
      inputTokens: aiResult.inputTokens ?? 1000,
      outputTokens: aiResult.outputTokens ?? 300,
      taskType: aiResult.taskType ?? "Customer support",
      quality:
        aiResult.quality === "High"
          ? "High accuracy"
          : aiResult.quality ?? "Balanced",
      cacheShare: aiResult.cacheShare ?? 30,
      batchShare: aiResult.batchShare ?? 20,
    });

    setTimeout(() => {
      document.getElementById("workload-form")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 150);
  };

  // Clear AI result
  const clearAIResult = () => {
    setAiResult(null);
    setAiError("");
    setAppliedAIData(null);
  };

  // Lead form submission
  const handleLeadSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setLeadLoading(true);
    setLeadMessage("");
    setLeadError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/leads`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: leadEmail,
            company: leadCompany,
            role: leadRole,
            monthly_spend: leadSpend,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to submit your details."
        );
      }

      setLeadMessage(
        "Thank you! Your details have been submitted successfully."
      );

      setLeadEmail("");
      setLeadCompany("");
      setLeadRole("");
      setLeadSpend("");
    } catch (err) {
      setLeadError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLeadLoading(false);
    }
  };

  return (
    <main className="app">
      <nav className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">M</span>
          meterline
        </a>

        <div className="nav-links">
          <a href="#how-it-works">How it works</a>

          <a href="#optimizer" className="nav-button">
            Try optimizer <span>↗</span>
          </a>
        </div>
      </nav>

      {/* Hero section */}
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="status-dot"></span>
            SMARTER AI SPENDING STARTS HERE
          </div>

          <h1>
            Your AI costs
            <br />
            deserve a <span>better plan.</span>
          </h1>

          <p className="hero-description">
            Understand your LLM spending, compare smarter model choices
            and discover opportunities to reduce costs without
            compromising quality.
          </p>

          <div className="hero-actions">
            <a href="#optimizer" className="primary-button">
              Explore your costs <span>↗</span>
            </a>

            <a href="#how-it-works" className="secondary-button">
              See how it works
            </a>
          </div>

          <div className="trust-note">
            <span>✓</span> Free to explore
            <span>✓</span> Transparent calculations
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow"></div>

          <div className="floating-label label-top">
            <span className="label-dot"></span>
            Cost intelligence
          </div>

          <div className="dashboard-card">
            <div className="dashboard-heading">
              <div>
                <span className="small-label">METERLINE PREVIEW</span>
                <h2>Smarter AI spend</h2>
                <span className="muted-text">
                  Your cost analysis starts here
                </span>
              </div>

              <div className="trend-badge">✦ Optimize</div>
            </div>

            <div className="preview-message">
              <TrendingDown size={35} />

              <div>
                <strong>Find your opportunities</strong>
                <p>Start with your current AI workload.</p>
              </div>
            </div>

            <div className="dashboard-footer">
              <span>Calculation engine</span>
              <strong>Ready to use</strong>
            </div>
          </div>

          <div className="floating-label label-bottom">
            <span className="sparkle">✦</span>
            Transparent pricing
          </div>
        </div>
      </section>

      {/* Stats section */}
      <section className="stats-strip">
        <div>
          <strong>Know your costs</strong>
          <span>Calculate monthly token spending</span>
        </div>

        <div>
          <strong>Compare options</strong>
          <span>Explore model alternatives</span>
        </div>

        <div>
          <strong>Optimize smarter</strong>
          <span>Understand potential savings</span>
        </div>
      </section>

      {/* Optimizer section */}
      <section className="optimizer-section" id="optimizer">
        <div className="section-heading">
          <span className="section-tag">LET'S GET STARTED</span>

          <h2>Tell us about your AI workload.</h2>

          <p>
            Enter your current AI usage details. Meterline will
            calculate your estimated monthly baseline cost.
          </p>
        </div>

       
<div id="workload-form">
  <WorkloadForm
    key={appliedAIData ? JSON.stringify(appliedAIData) : "saved"}
    onSubmit={handleCalculate}
    initialData={appliedAIData}
  />
</div>


        <AIIntake
          onAnalyze={handleAIAnalyze}
          loading={aiLoading}
        />

        {aiLoading && (
          <p className="ai-loading-message">
            Analyzing your workload. Please wait...
          </p>
        )}

        {aiError && (
          <div className="ai-error" role="alert">
            <strong>AI analysis failed</strong>
            <p>{aiError}</p>
          </div>
        )}

        {aiResult && (
          <div className="ai-review">
            <h3>AI extracted workload details</h3>

            <p>
              Review the information extracted from your description.
              Missing values will use the form's default settings.
            </p>

            <div className="ai-review-details">
              <p>
                <strong>Monthly requests:</strong>{" "}
                {aiResult.requests ?? "Not specified"}
              </p>

              <p>
                <strong>Input tokens:</strong>{" "}
                {aiResult.inputTokens ?? "Not specified"}
              </p>

              <p>
                <strong>Output tokens:</strong>{" "}
                {aiResult.outputTokens ?? "Not specified"}
              </p>

              <p>
                <strong>Task type:</strong>{" "}
                {aiResult.taskType ?? "Not specified"}
              </p>

              <p>
                <strong>Quality:</strong>{" "}
                {aiResult.quality ?? "Not specified"}
              </p>

              <p>
                <strong>Provider:</strong>{" "}
                {aiResult.provider ?? "Will use OpenAI default"}
              </p>

              <p>
                <strong>Model:</strong>{" "}
                {aiResult.model ?? "Will use GPT-4o default"}
              </p>

              <p>
                <strong>Cache share:</strong>{" "}
                {aiResult.cacheShare !== null
                  ? `${aiResult.cacheShare}%`
                  : "Default: 30%"}
              </p>

              <p>
                <strong>Batch share:</strong>{" "}
                {aiResult.batchShare !== null
                  ? `${aiResult.batchShare}%`
                  : "Default: 20%"}
              </p>
            </div>

            <button
              type="button"
              className="calculate-button"
              onClick={handleUseAIWorkload}
            >
              Use this workload <Sparkles size={18} />
            </button>

            <button
              type="button"
              onClick={clearAIResult}
            >
              Clear result
            </button>
          </div>
        )}

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Results section */}
      {result && (
        <section className="results-section" id="results">
          <div className="section-heading">
            <span className="section-tag">YOUR COST ANALYSIS</span>

            <h2>Here's what your AI workload costs.</h2>

            <p>
              Your estimated monthly baseline using the selected
              model's listed token prices.
            </p>
          </div>

          <div className="result-main-card">
            <div className="share-report-section">
  <button
    type="button"
    onClick={handleShareReport}
    disabled={shareLoading}
  >
    {shareLoading ? "Creating report..." : "Share Public Report"}
  </button>

  {shareUrl && (
    <div className="share-link">
      <p>Public report link created successfully!</p>
      <a href={shareUrl} target="_blank" rel="noreferrer">
        {shareUrl}
      </a>
      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(shareUrl)}
      >
        Copy Link
      </button>
    </div>
  )}

  {shareError && (
    <p className="error-message" role="alert">
      {shareError}
    </p>
  )}
</div>
            <div className="result-icon">
              <CheckCircle2 size={25} />
            </div>

            <span className="result-label">
              ESTIMATED MONTHLY SPEND
            </span>

            <h2>{formatUSD(result.totalCost)}</h2>

            <p>
              Based on {result.model} from {result.provider}
            </p>

            <span className="pricing-status">
              Pricing status: {result.pricingStatus}
            </span>
          </div>

          <div className="result-grid">
            <div className="result-card">
              <span className="result-label">Real-time input cost</span>
              <h3>{formatUSD(result.inputCost)}</h3>
              <p>Uncached input tokens</p>
            </div>

            <div className="result-card">
              <span className="result-label">Cached input cost</span>
              <h3>{formatUSD(result.cachedInputCost)}</h3>
              <p>Real-time cached input tokens</p>
            </div>

            <div className="result-card">
              <span className="result-label">Real-time output cost</span>
              <h3>{formatUSD(result.outputCost)}</h3>
              <p>Standard output pricing</p>
            </div>

            <div className="result-card">
              <span className="result-label">Batch input cost</span>
              <h3>{formatUSD(result.batchInputCost)}</h3>
              <p>Batch-eligible input tokens</p>
            </div>

            <div className="result-card">
              <span className="result-label">Batch output cost</span>
              <h3>{formatUSD(result.batchOutputCost)}</h3>
              <p>Batch-eligible output tokens</p>
            </div>

            <div className="result-card">
              <span className="result-label">Estimated annual spend</span>
              <h3>{formatUSD(result.totalCost * 12)}</h3>
              <p>Projected cost over 12 months</p>
            </div>
          </div>

          <div className="calculation-note">
            <strong>How we calculate your costs</strong>

            <p>
              Your monthly estimate separates real-time uncached input,
              cached input, real-time output, batch input, and batch output.
              Caching applies only to the real-time input portion.
              Batch pricing applies to the batch-eligible portion.
              We do not stack caching and batch discounts on the same tokens.
            </p>
          </div>

          {/* Optimization section */}
          {optimization && (
            <section className="savings-breakdown">
              <div className="section-heading">
                <span className="section-tag">COST OPTIMIZATION</span>

                <h2>See where your savings come from.</h2>

                <p>
                  Explore the estimated impact of each optimization
                  using a step-by-step savings calculation.
                </p>
              </div>

              <div className="savings-overview">
                <div className="savings-overview-card">
                  <span>Original monthly cost</span>
                  <h3>{formatUSD(optimization.baselineCost)}</h3>
                </div>

                <div className="savings-overview-card">
                  <span>Optimized monthly cost</span>
                  <h3>{formatUSD(optimization.finalOptimizedCost)}</h3>
                </div>

                <div className="savings-overview-card highlight">
                  <span>Total monthly savings</span>
                  <h3>{formatUSD(optimization.totalMonthlySavings)}</h3>
                </div>
              </div>

              <div className="savings-chart-card">
                <h3>Monthly savings by optimization</h3>

                <p>Estimated savings in USD, applied in order.</p>

                {[
                  {
                    label: "Batch processing",
                    value: optimization.batchSavings,
                  },
                  {
                    label: "Prompt caching",
                    value: optimization.cachingSavings,
                  },
                  {
                    label: "Model switching",
                    value: optimization.modelSwitchSavings,
                  },
                  {
                    label: "Committed capacity (20%)",
                    value: optimization.committedCapacitySavings,
                  },
                ].map((item) => {
                  const percentage =
                    optimization.baselineCost > 0
                      ? (item.value / optimization.baselineCost) * 100
                      : 0;

                  return (
                    <div className="savings-bar-item" key={item.label}>
                      <div className="savings-bar-heading">
                        <strong>{item.label}</strong>
                        <span>{formatUSD(item.value)}</span>
                      </div>

                      <div className="savings-bar-track">
                        <div
                          className="savings-bar-fill"
                          style={{
                            width: `${Math.min(100, percentage)}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="savings-chart-footer">
                  <span>Potential annual savings</span>
                  <strong>{formatUSD(optimization.annualSavings)}</strong>
                </div>

                <p className="savings-disclaimer">
                  Model switching uses provisional quality tiers and
                  estimated prices; it does not guarantee equivalent
                  performance. Caching and batch savings depend on actual
                  eligibility and usage. Committed capacity assumes an
                  additional 20% discount on the remaining optimized cost;
                  actual provider terms and eligibility may differ.
                </p>
              </div>
            </section>
          )}

          {/* Model comparison */}
          <div className="comparison-section">
            <div className="comparison-heading">
              <div>
                <span className="section-tag">MODEL COMPARISON</span>

                <h2>Top 3 recommended models.</h2>

                <p>
                  Cheaper alternatives that meet your selected quality
                  requirement.
                </p>
              </div>

              <div className="comparison-icon">
                <Sparkles size={24} />
              </div>
            </div>

            {topRecommendations.length > 0 ? (
              <div className="comparison-list">
                {topRecommendations.map((item, index) => (
                  <article
                    className="comparison-card"
                    key={item.modelId}
                  >
                    <div className="comparison-model">
                      <div className="model-icon">
                        <TrendingDown size={19} />
                      </div>

                      <div>
                        <h3>
                          {index === 0 ? "⭐ " : ""}
                          {item.model}
                        </h3>

                        <span>{item.provider}</span>
                      </div>
                    </div>

                    <div className="comparison-price">
                      <span>Estimated monthly cost</span>
                      <strong>{formatUSD(item.monthlyCost)}</strong>
                    </div>

                    <div className="comparison-savings">
                      <TrendingDown size={17} />

                      <strong>
                        Save {formatUSD(item.monthlySavings)}/month
                      </strong>

                      <span>
                        {item.savingsPercent.toFixed(1)}% less
                      </span>
                    </div>

                    <div className="comparison-status">
                      <span>
                        Quality tier: {item.qualityTier}
                      </span>

                      <span> · {item.pricingStatus}</span>
                    </div>

                    <p className="recommendation-reason">
                      Meets your selected quality requirement and has
                      a lower estimated monthly cost than your current model.
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="calculation-note">
                <strong>No cheaper alternatives found.</strong>

                <p>
                  No active alternative model currently meets your
                  selected quality requirement at a lower estimated cost.
                </p>
              </div>
            )}

            <div className="calculation-note">
              <strong>Recommendation methodology</strong>

              <p>
                Models are filtered by provider, active pricing status
                and selected quality tier. The three lowest-cost
                alternatives that are cheaper than the current model
                are displayed. Quality tiers are provisional assumptions,
                not verified benchmark guarantees. Test models before
                production use.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-tag">SIMPLE BY DESIGN</span>

          <h2>A clearer path to lower AI costs.</h2>
        </div>

        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number">01</span>
            <h3>Describe your workload</h3>
            <p>
              Enter your AI usage in everyday language or use the
              manual form.
            </p>
          </article>

          <article className="step-card">
            <span className="step-number">02</span>
            <h3>Explore smarter options</h3>
            <p>
              Compare models, pricing and optimization opportunities.
            </p>
          </article>

          <article className="step-card">
            <span className="step-number">03</span>
            <h3>Understand your savings</h3>
            <p>
              See a transparent breakdown of costs and trade-offs.
            </p>
          </article>
        </div>
      </section>

      {/* Lead capture section */}
      <section className="lead-section" id="get-started">
        <div className="section-heading">
          <span className="section-tag">STAY CONNECTED</span>

          <h2>Want to optimize your AI spending?</h2>

          <p>
            Share your details to stay connected with Meterline
            and explore smarter AI cost management.
          </p>
        </div>

        <form className="lead-form" onSubmit={handleLeadSubmit}>
          <input
            type="email"
            placeholder="Your email address"
            value={leadEmail}
            onChange={(e) => setLeadEmail(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Company name (optional)"
            value={leadCompany}
            onChange={(e) => setLeadCompany(e.target.value)}
          />

          <input
            type="text"
            placeholder="Your role (optional)"
            value={leadRole}
            onChange={(e) => setLeadRole(e.target.value)}
          />

          <select
            value={leadSpend}
            onChange={(e) => setLeadSpend(e.target.value)}
          >
            <option value="">Monthly AI spending (optional)</option>
            <option value="Under $50">Under $50</option>
            <option value="$50-$100">$50-$100</option>
            <option value="$100-$500">$100-$500</option>
            <option value="$500-$1000">$500-$1000</option>
            <option value="Above $1000">Above $1000</option>
          </select>

          <button
            type="submit"
            className="primary-button"
            disabled={leadLoading}
          >
            {leadLoading ? "Submitting..." : "Get started"}
          </button>

          {leadMessage && (
            <p className="lead-success" role="status">
              {leadMessage}
            </p>
          )}

          {leadError && (
            <p className="lead-error" role="alert">
              {leadError}
            </p>
          )}
        </form>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a className="brand" href="#">
          <span className="brand-icon">M</span>
          meterline
        </a>

        <p>Make every AI token count.</p>

        <span>© 2026 Meterline. Built for smarter AI spending.</span>
      </footer>
    </main>
  );
}

function App() {
  const path = window.location.pathname;

  if (path.startsWith("/report/")) {
    return <PublicReport />;
  }

  return <Dashboard />;
}

export default App;