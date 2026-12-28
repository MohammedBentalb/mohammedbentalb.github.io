import { CodeExcerpt } from "@/sections/case-study/code-excerpt";
import { NeuroVisionShowcaseClient } from "@/sections/neurovision/neurovision-showcase";

// The champion gate, highlighted at build time like the Medix excerpts.
const champion = {
  file: "src/brief_6_neurovision/actions/mlflow_utils.py",
  href: "https://github.com/MohammedBentalb/NeuroVision-Yolo/blob/main/src/brief_6_neurovision/actions/mlflow_utils.py",
  lang: "python" as const,
  source: `def promote_if_better(run_id, metric="test_map50", alias="champion"):
    new_v = mlflow.register_model(f"runs:/{run_id}/weights/best.pt", name)
    new_score = client.get_run(run_id).data.metrics[metric]
    try:
        champion = client.get_model_version_by_alias(name, alias)
        champion_score = client.get_run(champion.run_id).data.metrics[metric]
    except mlflow.MlflowException:
        champion_score = float("-inf")

    if new_score > champion_score:
        client.set_registered_model_alias(name, alias, new_v.version)
        return True
    return False`,
};

export function NeuroVisionShowcase() {
  return <NeuroVisionShowcaseClient code={<CodeExcerpt excerpt={champion} className="code-tight ring-1 ring-white/10" />} />;
}
