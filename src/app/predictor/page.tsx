import { PredictorClient } from "@/components/predictor-client";
import { getSupportedExams } from "@/lib/predictor";

export default function PredictorPage() {
  const supportedExams = getSupportedExams();
  return <PredictorClient supportedExams={supportedExams} />;
}
