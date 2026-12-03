// Mock API is on unless VITE_USE_MOCK=false (see README).
export const MOCK_ENABLED = import.meta.env.VITE_USE_MOCK !== 'false'
export { DEMO_OTP, DEMO_PASSWORD } from './db'
