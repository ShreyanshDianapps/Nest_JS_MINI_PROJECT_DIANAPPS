export interface StepDefinition {
  /** DTO class used to validate this step's `data` payload on COMPLETE. */
  dto: new (...args: any[]) => object;
  /** Whether the profile can only be COMPLETED once this step is done. */
  required: boolean;
}
