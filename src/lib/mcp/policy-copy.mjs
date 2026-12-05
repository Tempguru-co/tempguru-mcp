// Shared operational copy for runtime instructions and generated knowledge.
// The approved source is policies.json, also served by get_policies.
import policiesData from "../../../content/mcp-data/policies.json" with { type: "json" };

/** @param {string} topic */
export function policyText(topic) {
  const policy = policiesData.policies.find((item) => item.topic === topic);
  if (!policy?.confirmed_claims?.length) {
    throw new Error(`Missing confirmed policy copy for ${topic}`);
  }
  return policy.confirmed_claims.join(" ");
}

export const quoteResponseCopy = policyText("quote-response");
