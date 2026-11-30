// Estado global de interface: painel inferior (sheet) e aviso (toast).
import { reactive } from 'vue'

const ui = reactive({
  sheet: { open: false, kind: '' as string, payload: null as any },
  toast: { msg: '', show: false }
})
let timer: ReturnType<typeof setTimeout> | undefined

export function useUi() {
  return {
    ui,
    openSheet(kind: string, payload: any = null) {
      ui.sheet.kind = kind
      ui.sheet.payload = payload
      ui.sheet.open = true
    },
    closeSheet() {
      ui.sheet.open = false
    },
    toast(msg: string) {
      ui.toast.msg = msg
      ui.toast.show = true
      clearTimeout(timer)
      timer = setTimeout(() => (ui.toast.show = false), 2200)
    }
  }
}
