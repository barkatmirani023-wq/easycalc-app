export type InputType = 'number' | 'select' | 'date';
export interface CalcInput { key: string; label: string; type: InputType; placeholder?: string; defaultValue: number | string; min?: number; max?: number; unit?: string; options?: { value: string | number; label: string }[]; }
export interface CalcOutput { key: string; label: string; format: 'currency' | 'number' | 'percent' | 'text'; decimals?: number; }
export interface Faq { q: string; a: string; }
export interface Calculator { slug: string; name: string; category: string; description: string; kind: string; params?: Record<string, number | string>; inputs: CalcInput[]; outputs: CalcOutput[]; example: string; steps: string[]; faqs: Faq[]; }
export interface Category { slug: string; name: string; description: string; image: string; color: string; }
