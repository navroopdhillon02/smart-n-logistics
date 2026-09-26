// This file intentionally has no schema of its own.
// It re-exports the single real User model from the project root
// so there is only ever one schema definition to keep in sync.
export { default } from '../../models/User';
export type { IUser } from '../../models/User';