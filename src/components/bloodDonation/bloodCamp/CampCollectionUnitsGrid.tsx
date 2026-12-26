import { campCollectionBloodGroups } from "../../../constants/blood/campConstants/campCollection.constants"
import type { CampCollectionUnitsGridProps } from "../../../types/interface/blood/campInterface/CampCollection.interface"

// CHANGED: 8 blood groups with units - used by camp Collections and blood bank Camp handovers
const CampCollectionUnitsGrid = ({ units }: CampCollectionUnitsGridProps) => {
  return (
    <div className="grid grid-cols-4 gap-2">
      {campCollectionBloodGroups.map((group) => (
        <div key={group} className="rounded-lg border border-blood-border py-2 text-center">
          <p className="text-xs text-blood-muted">{group}</p>
          <p className="font-bold text-blood-navy">{units[group] ?? 0}</p>
        </div>
      ))}
    </div>
  )
}

export default CampCollectionUnitsGrid
