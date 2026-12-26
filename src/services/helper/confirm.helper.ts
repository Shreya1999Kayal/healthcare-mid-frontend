import store from "../../store/store"
import { closeConfirm, openConfirm } from "../../store/slice/confirm.slice"

// Keeps the waiting page's "answer" function until the user clicks a button
let sendAnswer: (answer: boolean) => void = () => {}

// Page calls this: opens the dialog and waits for true / false
export const confirmAction = (message: string, confirmText = "Yes, continue", isDanger = true) => {
  store.dispatch(openConfirm({ message, confirmText, isDanger }))

  return new Promise<boolean>((resolve) => {
    sendAnswer = resolve
  })
}

// Dialog calls this: closes the dialog and gives the answer to the page
export const answerConfirm = (answer: boolean) => {
  store.dispatch(closeConfirm())
  sendAnswer(answer)
}
