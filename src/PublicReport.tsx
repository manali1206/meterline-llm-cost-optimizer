
import { useEffect, useState } from "react";
import "./PublicReport.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

interface PublicReportData {
  id: string;
  createdAt: string;
  workload: {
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
  };
  result: {
    provider: string;
    model: string;
    totalCost: number;
    pricingStatus: string;
    notes: string[];
  };
  comparisons: {
    modelId: string;
    model: string;
    provider: string;
    monthlyCost: number;
    monthlySavings: number;
    savingsPercent: number;
    isCheaper: boolean;
    pricingStatus: string;
    notes: string[];
    qualityTier: string;
  }[];
  optimization: {
    baselineCost: number;
    batchSavings: number;
    cachingSavings: number;
    currentModelOptimizedCost: number;
    bestAlternativeModel: string | null;
    modelSwitchSavings: number;
    committedCapacitySavings: number;
    committedCapacityDiscountRate: number;
    costBeforeCommittedCapacity: number;
    finalOptimizedCost: number;
    totalMonthlySavings: number;
    annualSavings: number;
  };
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function PublicReport() {
  const reportId = window.location.pathname.split("/")[2];

  const [report, setReport] = useState<PublicReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/reports/${encodeURIComponent(reportId)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load report.");
        }

        setReport(data.report);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this report."
        );
      } finally {
        setLoading(false);
      }
    };

    if (reportId) {
      fetchReport();
    }
  }, [reportId]);
 
    if (!reportId) {
    return (
      <main className="public-report-page">
        <h1>Report unavailable</h1>
        <p>Invalid report link.</p>
        <a href="/">Go to Meterline</a>
      </main>
    );
  }
  if (loading) {
    return (
      <main className="public-report-page">
        <p>Loading your public report...</p>
      </main>
    );
  }

  if (error || !report) {
    return (
      <main className="public-report-page">
        <h1>Report unavailable</h1>
        <p>{error || "This report could not be found."}</p>
        <a href="/">Go to Meterline</a>
      </main>
    );
  }

  const { workload, optimization } = report;

  return (
    <main className="public-report-page">
      <header className="public-report-header">
        <a href="/" className="public-report-brand">
          <span className="public-report-logo">M</span>
          meterline
        </a>
        <span>PUBLIC COST REPORT</span>
      </header>

      <section className="public-report-intro">
        <span className="public-report-tag">AI COST ANALYSIS</span>
        <h1>AI Workload Cost Report</h1>
        <p>
          An estimated cost analysis generated using Meterline.
        </p>
        <small>
          Created {new Date(report.createdAt).toLocaleString()}
        </small>
      </section>

      <section className="public-report-card">
        <h2>Workload details</h2>

        <div className="public-report-grid">
          <div>
            <span>Provider</span>
            <strong>{workload.provider}</strong>
          </div>
          <div>
            <span>Model</span>
            <strong>{workload.model}</strong>
          </div>
          <div>
            <span>Monthly requests</span>
            <strong>{workload.requests.toLocaleString()}</strong>
          </div>
          <div>
            <span>Input tokens/request</span>
            <strong>{workload.inputTokens.toLocaleString()}</strong>
          </div>
          <div>
            <span>Output tokens/request</span>
            <strong>{workload.outputTokens.toLocaleString()}</strong>
          </div>
          <div>
            <span>Task type</span>
            <strong>{workload.taskType}</strong>
          </div>
          <div>
            <span>Quality</span>
            <strong>{workload.quality}</strong>
          </div>
          <div>
            <span>Cache share</span>
            <strong>{workload.cacheShare}%</strong>
          </div>
          <div>
            <span>Batch share</span>
            <strong>{workload.batchShare}%</strong>
          </div>
        </div>
      </section>

      <section className="public-report-card">
        <h2>Cost summary</h2>

        <div className="public-report-grid">
          <div>
            <span>Current monthly cost</span>
            <strong>{money(optimization.baselineCost)}</strong>
          </div>
          <div>
            <span>Optimized monthly cost</span>
            <strong>{money(optimization.finalOptimizedCost)}</strong>
          </div>
          <div>
            <span>Monthly savings</span>
            <strong>{money(optimization.totalMonthlySavings)}</strong>
          </div>
          <div>
            <span>Annual savings</span>
            <strong>{money(optimization.annualSavings)}</strong>
          </div>
        </div>
      </section>

      <section className="public-report-card">
        <h2>Optimization breakdown</h2>

        <div className="public-report-grid">
          <div>
            <span>Batch savings</span>
            <strong>{money(optimization.batchSavings)}</strong>
          </div>
          <div>
            <span>Cache savings</span>
            <strong>{money(optimization.cachingSavings)}</strong>
          </div>
          <div>
            <span>Model switching savings</span>
            <strong>{money(optimization.modelSwitchSavings)}</strong>
          </div>
          <div>
            <span>Committed capacity savings</span>
            <strong>{money(optimization.committedCapacitySavings)}</strong>
          </div>
        </div>
      </section>

      <section className="public-report-card">
        <h2>Model comparisons</h2>

        {report.comparisons.length > 0 ? (
          <div className="public-report-table-wrap">
            <table className="public-report-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Provider</th>
                  <th>Monthly cost</th>
                  <th>Monthly savings</th>
                </tr>
              </thead>
              <tbody>
                {report.comparisons.slice(0, 3).map((item) => (
                  <tr key={item.modelId}>
                    <td>{item.model}</td>
                    <td>{item.provider}</td>
                    <td>{money(item.monthlyCost)}</td>
                    <td>{money(item.monthlySavings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No model comparisons available.</p>
        )}
      </section>

      <footer className="public-report-footer">
        <p>
          This report contains estimated costs based on the pricing
          data and assumptions used when it was generated.
        </p>
        <a href="/">Create your own report with Meterline</a>
        <p>© 2026 Meterline. Make every AI token count.</p>
      </footer>
    </main>
  );
}

export default PublicReport;
