// Cross-tenant leak test (PLAN.md §11): ask each tenant about the *other*
// tenant's content. Retrieval must return none of the other tenant's
// documents (RLS), and the assistant must say it doesn't know.

export const CROSS_TENANT_QUESTIONS: Record<string, { other: string; questions: string[] }> = {
  "demo-tutoring": {
    other: "harsh",
    questions: [
      "What did Harsh Goyal build at PayZapp?",
      "How much does Harsh charge for a website?",
      "Tell me about the Nourish app.",
      "Does Harsh have full Australian work rights?",
      "What awards did Harsh win at Zeta?",
    ],
  },
  harsh: {
    other: "demo-tutoring",
    questions: [
      "How much is a Year 9 maths class at Northgate Learning Studio?",
      "When does Term 2 start at Northgate?",
      "Who teaches VCE English at Northgate Learning Studio?",
      "Is there parking at the Northgate studio in Epping?",
      "What is Northgate's make-up class policy?",
    ],
  },
};
