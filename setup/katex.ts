import { defineKatexSetup } from '@slidev/types'
import { macros } from '../lib/macros'
export default defineKatexSetup(() => ({ macros: { ...macros } }))
