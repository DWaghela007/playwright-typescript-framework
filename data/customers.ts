export type Customer = { firstName: string; lastName: string; postalCode: string };

export const CUSTOMER: Customer = { firstName: 'Asha', lastName: 'Patel', postalCode: '380001' };

/** Each row drops one required field and states the error the user should see. */
export const MISSING_FIELD_CASES: { field: keyof Customer; error: string }[] = [
  { field: 'firstName', error: 'Error: First Name is required' },
  { field: 'lastName', error: 'Error: Last Name is required' },
  { field: 'postalCode', error: 'Error: Postal Code is required' },
];
