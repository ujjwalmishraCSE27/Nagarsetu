const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const keywordWeights = [
  { terms: ["fire", "sparking", "electric", "electrical", "wire"], weight: 35 },
  { terms: ["collapse", "crack", "sinkhole", "structural"], weight: 28 },
  { terms: ["accident", "injury", "injured", "fatal", "death"], weight: 32 },
  { terms: ["flood", "waterlogging", "drainage", "sewage", "overflow"], weight: 22 },
  { terms: ["contaminated", "infection", "disease", "illness"], weight: 30 },
  { terms: ["pothole", "road", "streetlight", "street light"], weight: 16 },
  { terms: ["garbage", "waste", "bin", "trash"], weight: 12 },
  { terms: ["delay", "certificate", "document", "application"], weight: 6 },
];

const urgencyWeights = {
  immediate: 30,
  high: 22,
  medium: 12,
  low: 4,
};

const seriousnessWeights = {
  critical: 28,
  high: 20,
  medium: 12,
  low: 4,
};

const typeWeights = {
  utilities: 20,
  "public health": 26,
  sanitation: 12,
  infrastructure: 18,
  "street lighting": 10,
  "water supply": 16,
  administrative: 6,
};

const normalize = (value) => (value || "").toString().trim().toLowerCase();

export const scoreComplaintPriority = ({
  description,
  type,
  location,
  urgency,
  seriousness,
}) => {
  const text = normalize(description);
  const typeKey = normalize(type);
  const urgencyKey = normalize(urgency);
  const seriousnessKey = normalize(seriousness);

  let score = 10;

  if (typeKey && typeWeights[typeKey] != null) {
    score += typeWeights[typeKey];
  }

  if (urgencyKey && urgencyWeights[urgencyKey] != null) {
    score += urgencyWeights[urgencyKey];
  }

  if (seriousnessKey && seriousnessWeights[seriousnessKey] != null) {
    score += seriousnessWeights[seriousnessKey];
  }

  keywordWeights.forEach((rule) => {
    if (rule.terms.some((term) => text.includes(term))) {
      score += rule.weight;
    }
  });

  if (location && location.toString().trim().length > 0) {
    score += 4;
  }

  score = clamp(score, 0, 100);

  let label = "LOW";
  if (score > 70) {
    label = "HIGH (100%)";
  } else if (score >= 40) {
    label = "MEDIUM";
  }

  return { score, label };
};
