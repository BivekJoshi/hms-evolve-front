export const QUERY_KEYS = {
  auth: ['auth'],
  kyb: ['hospital', 'kyb'],
  hospitalOverview: ['hospital', 'overview'],
  kybQueue: (status) => ['platform', 'kyb', 'queue', status],
  kybReview: (hospitalId) => ['platform', 'kyb', 'review', String(hospitalId)],
  plans: ['plans'],
  adminPlans: ['platform', 'plans'],
}
