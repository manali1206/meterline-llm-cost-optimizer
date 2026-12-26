
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, Cpu, Sparkles } from "lucide-react";
import "./WorkloadForm.css";

export interface WorkloadData {
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  cacheShare: number;
  batchShare: number;
  committedCapacity: boolean;
}

interface WorkloadFormProps {
  onSubmit: (data: WorkloadData) => void;
  initialData?: Partial<WorkloadData> | null;
}

const STORAGE_KEY = "meterline-workload";

const MODEL_OPTIONS: Record<
  string,
  { value: string; label: string }[]
> = {
  OpenAI: [
    { value: "gpt-4o", label: "GPT-4o" },
    { value: "gpt-4o-mini", label: "GPT-4o mini" },
    { value: "gpt-4.1", label: "GPT-4.1" },
    { value: "gpt-5.4-mini", label: "GPT-5.4 mini" },
    { value: "gpt-5.2", label: "GPT-5.2" },
  ],
  Anthropic: [
    { value: "claude-sonnet", label: "Claude Sonnet" },
    { value: "claude-haiku", label: "Claude Haiku" },
  ],
};

const DEFAULT_FORM: WorkloadData = {
  provider: "OpenAI",
  model: "gpt-4o",
  requests: 50000,
  inputTokens: 1000,
  outputTokens: 300,
  taskType: "Customer support",
  quality: "Balanced",
  cacheShare: 30,
  batchShare: 20,
  committedCapacity: false,
};

function saveWorkload(data: WorkloadData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    console.warn("Could not save workload data.");
  }
}

function normalizeWorkload(
  data: Partial<WorkloadData>
): WorkloadData {
  const provider =
    data.provider && data.provider in MODEL_OPTIONS
      ? data.provider
      : DEFAULT_FORM.provider;

  const availableModels = MODEL_OPTIONS[provider];

  const model = availableModels.some(
    (item) => item.value === data.model
  )
    ? data.model!
    : availableModels[0].value;

  return {
    ...DEFAULT_FORM,
    ...data,
    provider,
    model,
    requests:
      Number.isInteger(data.requests) && data.requests! > 0
        ? data.requests!
        : DEFAULT_FORM.requests,
    inputTokens:
      Number.isInteger(data.inputTokens) && data.inputTokens! >= 0
        ? data.inputTokens!
        : DEFAULT_FORM.inputTokens,
    outputTokens:
      Number.isInteger(data.outputTokens) && data.outputTokens! >= 0
        ? data.outputTokens!
        : DEFAULT_FORM.outputTokens,
    cacheShare:
      Number.isFinite(data.cacheShare) &&
      data.cacheShare! >= 0 &&
      data.cacheShare! <= 100
        ? data.cacheShare!
        : DEFAULT_FORM.cacheShare,
    batchShare:
      Number.isFinite(data.batchShare) &&
      data.batchShare! >= 0 &&
      data.batchShare! <= 100
        ? data.batchShare!
        : DEFAULT_FORM.batchShare,
    committedCapacity:
      typeof data.committedCapacity === "boolean"
        ? data.committedCapacity
        : DEFAULT_FORM.committedCapacity,
  };
}

function loadSavedWorkload(): WorkloadData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return normalizeWorkload(JSON.parse(saved));
    }
  } catch {
    console.warn("Could not restore saved workload.");
  }

  return DEFAULT_FORM;
}

function WorkloadForm({
  onSubmit,
  initialData,
}: WorkloadFormProps) {
  const [form, setForm] = useState<WorkloadData>(() => {
    const updated = normalizeWorkload(
      initialData ?? loadSavedWorkload()
    );

    if (initialData?.quality === "High") {
      updated.quality = "High accuracy";
    }

    if (initialData) {
      saveWorkload(updated);
    }

    return updated;
  });

  const updateField = (
    field: keyof WorkloadData,
    value: string | number | boolean
  ) => {
    setForm((previous) => {
      const updated = {
        ...previous,
        [field]: value,
      };

      saveWorkload(updated);
      return updated;
    });
  };

  const handleProviderChange = (provider: string) => {
    const firstModel = MODEL_OPTIONS[provider][0].value;

    setForm((previous) => {
      const updated = {
        ...previous,
        provider,
        model: firstModel,
      };

      saveWorkload(updated);
      return updated;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !Number.isInteger(form.requests) ||
      !Number.isInteger(form.inputTokens) ||
      !Number.isInteger(form.outputTokens) ||
      form.requests <= 0 ||
      form.inputTokens < 0 ||
      form.outputTokens < 0 ||
      form.cacheShare < 0 ||
      form.cacheShare > 100 ||
      form.batchShare < 0 ||
      form.batchShare > 100
    ) {
      alert("Please enter valid workload values.");
      return;
    }

    saveWorkload(form);
    onSubmit(form);
  };

  return (
    <form className="workload-form" onSubmit={handleSubmit}>
      <div className="form-intro">
        <div className="form-icon">
          <Cpu size={22} />
        </div>

        <div>
          <h3>Your workload details</h3>
          <p>
            Enter your current AI usage to explore cost-saving options.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label htmlFor="provider">AI Provider</label>
          <select
            id="provider"
            value={form.provider}
            onChange={(e) => handleProviderChange(e.target.value)}
          >
            <option value="OpenAI">OpenAI</option>
            <option value="Anthropic">Anthropic</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="model">Current Model</label>
          <select
            id="model"
            value={form.model}
            onChange={(e) => updateField("model", e.target.value)}
          >
            {MODEL_OPTIONS[form.provider].map((model) => (
              <option key={model.value} value={model.value}>
                {model.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="requests">Requests per month</label>
          <input
            id="requests"
            type="number"
            min="1"
            step="1"
            value={form.requests}
            onChange={(e) =>
              updateField("requests", Number(e.target.value))
            }
            required
          />
        </div>

        <div className="field">
          <label htmlFor="inputTokens">
            Average input tokens / request
          </label>
          <input
            id="inputTokens"
            type="number"
            min="0"
            step="1"
            value={form.inputTokens}
            onChange={(e) =>
              updateField("inputTokens", Number(e.target.value))
            }
            required
          />
        </div>

        <div className="field">
          <label htmlFor="outputTokens">
            Average output tokens / request
          </label>
          <input
            id="outputTokens"
            type="number"
            min="0"
            step="1"
            value={form.outputTokens}
            onChange={(e) =>
              updateField("outputTokens", Number(e.target.value))
            }
            required
          />
        </div>

        <div className="field">
          <label htmlFor="taskType">Main task type</label>
          <select
            id="taskType"
            value={form.taskType}
            onChange={(e) => updateField("taskType", e.target.value)}
          >
            <option>Customer support</option>
            <option>Content generation</option>
            <option>Code generation</option>
            <option>Summarization</option>
            <option>Data extraction</option>
            <option>Reasoning and analysis</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="quality">Required quality level</label>
          <select
            id="quality"
            value={form.quality}
            onChange={(e) => updateField("quality", e.target.value)}
          >
            <option>Budget</option>
            <option>Balanced</option>
            <option>High accuracy</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="cacheShare">
            Repeated prompt prefix (%)
          </label>
          <input
            id="cacheShare"
            type="number"
            min="0"
            max="100"
            value={form.cacheShare}
            onChange={(e) =>
              updateField("cacheShare", Number(e.target.value))
            }
            required
          />
        </div>

        <div className="field">
          <label htmlFor="batchShare">
            Batch-eligible requests (%)
          </label>
          <input
            id="batchShare"
            type="number"
            min="0"
            max="100"
            value={form.batchShare}
            onChange={(e) =>
              updateField("batchShare", Number(e.target.value))
            }
            required
          />
        </div>
      </div>

      <div className="commitment-option">
        <label>
          <input
            type="checkbox"
            checked={form.committedCapacity}
            onChange={(e) =>
              updateField("committedCapacity", e.target.checked)
            }
          />
          <span>
            <strong>Include committed capacity discount</strong>
            <small>
              Estimate an additional 20% discount on the optimized
              workload cost. Availability and eligibility vary by provider.
            </small>
          </span>
        </label>
      </div>

      <div className="form-note">
        <Sparkles size={17} />
        <p>
          These details help us compare model choices, caching and batch
          processing opportunities.
        </p>
      </div>

      <button className="calculate-button" type="submit">
        Calculate my AI costs <ArrowRight size={18} />
      </button>
    </form>
  );
}

export default WorkloadForm;
