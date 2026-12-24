/* Matndagi TypeScript misollari uchun umumiy tiplar va qiymatlar (3-bobdagi Task bilan bir xil).
   Misol shu nomlarni o‘zi e’lon qilsa, o‘ziniki ustun turadi. */
export const DEMO_TYPES = `
type TaskStatus = 'todo' | 'in_progress' | 'done'
type Priority = 1 | 2 | 3
interface Task {
  id: string; projectId: string; title: string; description: string | null
  status: TaskStatus; priority: Priority
  assigneeId: string | null; dueDate: string | null; createdAt: string; version: number
}
interface Project { id: string; name: string; ownerId: string; createdAt: string }
interface User { id: string; name: string; email: string; role: 'owner' | 'admin' | 'member' }
type CreateTaskInput = Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>
type UpdateTaskInput = Partial<CreateTaskInput> & Pick<Task, 'version'>
type Paginated<T> = { data: T[]; meta: { nextCursor: string | null; total?: number } }
declare const task: Task
declare const tasks: Task[]
declare const newTask: Task
declare const user: User
declare const project: Project
declare const id: string
declare const title: string
declare const q: string
declare const projectId: string
declare const taskId: string
declare const res: Response
declare const raw: string
declare function sleep(ms: number): Promise<void>
declare function loadTask(id: string): Promise<Task | null>
// Nuxt’dagi kabi importsiz Vue nomlari
declare const ref: typeof import('vue')['ref']
declare const reactive: typeof import('vue')['reactive']
declare const computed: typeof import('vue')['computed']
declare const watch: typeof import('vue')['watch']
declare const watchEffect: typeof import('vue')['watchEffect']
declare const nextTick: typeof import('vue')['nextTick']
declare const shallowRef: typeof import('vue')['shallowRef']
declare const triggerRef: typeof import('vue')['triggerRef']
declare const toRef: typeof import('vue')['toRef']
declare const toRefs: typeof import('vue')['toRefs']
declare const toRaw: typeof import('vue')['toRaw']
declare const toValue: typeof import('vue')['toValue']
declare const markRaw: typeof import('vue')['markRaw']
declare const readonly: typeof import('vue')['readonly']
declare const isRef: typeof import('vue')['isRef']
declare const unref: typeof import('vue')['unref']
declare const customRef: typeof import('vue')['customRef']
declare const effectScope: typeof import('vue')['effectScope']
declare const onScopeDispose: typeof import('vue')['onScopeDispose']
declare const onWatcherCleanup: typeof import('vue')['onWatcherCleanup']
declare const onMounted: typeof import('vue')['onMounted']
declare const onUnmounted: typeof import('vue')['onUnmounted']
declare const onBeforeUnmount: typeof import('vue')['onBeforeUnmount']
declare const useTemplateRef: typeof import('vue')['useTemplateRef']
declare const useId: typeof import('vue')['useId']
declare const provide: typeof import('vue')['provide']
declare const inject: typeof import('vue')['inject']
declare const defineAsyncComponent: typeof import('vue')['defineAsyncComponent']
declare const defineComponent: typeof import('vue')['defineComponent']
type Ref<T = any, S = T> = import('vue').Ref<T, S>
type ComputedRef<T = any> = import('vue').ComputedRef<T>
type MaybeRef<T = any> = import('vue').MaybeRef<T>
type MaybeRefOrGetter<T = any> = import('vue').MaybeRefOrGetter<T>
type InjectionKey<T> = import('vue').InjectionKey<T>
declare const z: typeof import('zod')['z']
`
