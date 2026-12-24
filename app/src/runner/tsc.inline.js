import ts from 'typescript'
import libs from 'virtual:ts-libs'
import { createChecker } from './tsc.core.js'
export const checker = () => createChecker(ts, libs)
