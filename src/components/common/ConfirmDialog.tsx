import { publicAlertTheme, roleAlertThemes } from "../../constants/roleAlert.constants"
import { useAppSelector } from "../../hooks/useRedux"
import { answerConfirm } from "../../services/helper/confirm.helper"

// One confirm popup for every dashboard, colours come from the logged in role
const ConfirmDialog = () => {
  const { isOpen, message, confirmText, isDanger } = useAppSelector((state) => state.confirm)
  const { user } = useAppSelector((state) => state.auth)

  if (!isOpen) return null

  const theme = user ? roleAlertThemes[user.role] : publicAlertTheme

  return (
    // z-[60]: opens above your other popups, which use z-50
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onKeyDown={(e) => {
        if (e.key === "Escape") answerConfirm(false)
      }}
    >
      <div className={`flex w-full max-w-md flex-col gap-4 rounded-2xl border p-5 shadow-xl ${theme.card}`}>
        <div>
          <h2 id="confirm-title" className={`text-lg font-bold ${theme.title}`}>Are you sure?</h2>
          <p id="confirm-message" className={`mt-1 text-sm ${theme.text}`}>{message}</p>
        </div>

        <div className="flex justify-end gap-3">
          {/* autoFocus: Esc works at once, and Enter can't delete by mistake */}
          <button
            type="button"
            autoFocus
            onClick={() => answerConfirm(false)}
            className={`rounded-md border px-4 py-2 text-sm font-semibold ${theme.cancelButton}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => answerConfirm(true)}
            className={`rounded-md px-4 py-2 text-sm font-semibold text-white ${
              isDanger ? "bg-red-600 hover:bg-red-700" : theme.confirmButton
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
