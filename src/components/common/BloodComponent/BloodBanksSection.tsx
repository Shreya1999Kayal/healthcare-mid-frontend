import { useEffect } from "react"
import { bankViews } from "../../../constants/public/bloods.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getPublicBanksThunk, setPublicBankView } from "../../../store/slice/publicBlood.slice"
import BloodBankCard from "./BloodBankCard"
import SwitchTabs from "./SwitchTabs"

// CHANGED: real banks from the API - useState and mock banks removed
const BloodBanksSection = () => {
  const dispatch = useAppDispatch()
  const { banks, bankView, isBanksLoading, banksError } = useAppSelector((state) => state.publicBlood)

  useEffect(() => {
    dispatch(getPublicBanksThunk(bankView))
  }, [dispatch, bankView])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <SwitchTabs options={bankViews} value={bankView} onChange={(value) => dispatch(setPublicBankView(value))} />
        <p className="mt-3 text-sm text-medical-muted">
          {bankView === "hospital"
            ? "Seva hospitals that have blood in stock right now."
            : "Independent blood banks run by other organisations."}
        </p>
      </div>

      {banksError ? (
        <p className="rounded-2xl bg-white p-8 text-center text-red-600">{banksError}</p>
      ) : banks.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-medical-muted">
          {isBanksLoading ? "Loading blood banks..." : "No blood banks to show right now."}
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {banks.map((bank) => (
            <BloodBankCard key={bank.id} bank={bank} />
          ))}
        </div>
      )}
    </div>
  )
}

export default BloodBanksSection
