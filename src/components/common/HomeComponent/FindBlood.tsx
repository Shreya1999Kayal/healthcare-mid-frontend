
import { useEffect } from "react" // CHANGED
import { Button, Typography } from "@mui/material"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { bloodServices } from "../../../constants/public/bloods.constants"
import BloodCard from "./BloodCard"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { getBloodSummaryThunk } from "../../../store/slice/publicBlood.slice" // CHANGED
import { formatCampDate } from "../../../services/helper/public/blood.helper" // CHANGED
import { hoverGradient, primaryGradient } from "../../../constants/public/ui.constants"


const FindBlood = () => {
  // CHANGED: real counts on the cards
  const dispatch = useAppDispatch()
  const { summary } = useAppSelector((state) => state.publicBlood)

  useEffect(() => {
    dispatch(getBloodSummaryThunk())
  }, [dispatch])

  // API not loaded -> keep the plain text from bloodServices
  const getHighlight = (id: string, text: string) => {
    if (!summary) return text
    if (id === "donors") return `${summary.donorCount} donors available now`
    if (id === "blood-banks") return `${summary.bankCount} blood banks on Seva`
    if (!summary.nextCamp) return "No upcoming camps right now"
    return `Next camp: ${formatCampDate(summary.nextCamp.date)}, ${summary.nextCamp.city}`
  }

  return (
    <section className="w-full bg-medical-bg px-6 py-16 md:px-16">
      {/* Heading */}
      <div className="mx-auto max-w-2xl text-center">
        <Typography
          variant="h3"
          sx={{ fontSize: { xs: "1.8rem", md: "2.5rem" }, lineHeight: 1.2 }}
        >
          Blood when it matters
        </Typography>
        <Typography sx={{ color: "text.secondary", mt: 2 }}>
          Find donors, join a donation camp or check blood banks near you, all in one place.
        </Typography>
      </div>

      {/* Cards */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {bloodServices.map((service) => (
          <BloodCard key={service.id} service={{ ...service, highlight: getHighlight(service.id, service.highlight) }} />
        ))}
      </div>

      {/* Explore */}
      <div className="mt-10 flex justify-center">
        <Button
          component={Link}
          to="/blood"
          variant="contained"
          size="large"
          disableElevation
          endIcon={<ArrowRight size={18} />}
          sx={{
            borderRadius: 999,
            px: 4,
            background: primaryGradient,
            "&:hover": { background:  hoverGradient},
          }}
        >
          Explore blood services
        </Button>
      </div>
    </section>
  )
}

export default FindBlood