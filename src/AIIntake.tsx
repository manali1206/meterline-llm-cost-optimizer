
import { useState } from "react";
import { Sparkles, ArrowRight, FileText } from "lucide-react";

interface AIIntakeProps {
  onAnalyze: (description: string) => void;
  loading?: boolean;
}

function AIIntake({ onAnalyze, loading = false }: AIIntakeProps) {
  const [description, setDescription] = useState("");

  const handleSubmit = () => {
    console.log("Analyze button clicked");

    if (!description.trim()) {
      console.log("Description is empty");
      return;
    }

    console.log("Sending description to App.tsx");
    onAnalyze(description.trim());
  };

  return (
    <section className="ai-intake">
      <div className="ai-intake-heading">
        <div className="ai-intake-icon">
          <Sparkles size={22} />
        </div>

        <div>
          <h2>Describe your AI workload</h2>
          <p>
            Tell us how your application uses AI. Meterline will help
            turn your description into workload details.
          </p>
        </div>
      </div>

      <div className="ai-intake-input">
        <label htmlFor="workload-description">
          Your workload description
        </label>

        <textarea
          id="workload-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Example: My customer support application handles 50,000 requests every month. Each request uses around 1,000 input tokens and 300 output tokens..."
          rows={5}
          maxLength={3000}
        />

        <div className="ai-intake-footer">
          <span>{description.length}/3000 characters</span>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!description.trim() || loading}
          >
            {loading ? "Analyzing..." : "Analyze workload"}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>

      <div className="ai-intake-tip">
        <FileText size={18} />
        <span>
          Include monthly requests, average tokens, task type, and
          quality requirements for better results.
        </span>
      </div>
    </section>
  );
}

export default AIIntake;
