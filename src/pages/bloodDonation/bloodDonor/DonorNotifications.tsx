import { useEffect } from "react"
import { BellOff, CheckCheck } from "lucide-react"
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getDonorNotificationsThunk, getDonorUnreadCountThunk, markAllDonorNotificationsReadThunk, markDonorNotificationReadThunk } from "../../../store/slice/donorNotification.slice"
import { useNavigate, useOutletContext } from "react-router-dom"
import type { DonorOutletContext } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"
import { donorPath } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"

const DonorNotifications = () => {
 const dispatch=useAppDispatch(), navigate=useNavigate(), {donor}=useOutletContext<DonorOutletContext>()
 const {notifications,unreadCount,isLoading,error}=useAppSelector(s=>s.donorNotifications)
 useEffect(()=>{void dispatch(getDonorNotificationsThunk());void dispatch(getDonorUnreadCountThunk())},[dispatch])
 return <section className="flex flex-col gap-5"><header className="flex items-end justify-between"><div><h1 className="text-2xl font-extrabold text-blood-navy">Notifications</h1><p className="text-sm text-blood-muted">{unreadCount} unread</p></div><button disabled={!unreadCount} onClick={()=>void dispatch(markAllDonorNotificationsReadThunk())} className="flex items-center gap-2 rounded-md bg-blood-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"><CheckCheck size={16}/>Mark all read</button></header>
 {error&&<div role="alert" className={`${donorCardClass} text-red-700`}>{error}<button onClick={()=>void dispatch(getDonorNotificationsThunk())} className="ml-2 underline">Retry</button></div>}
 {isLoading?<p className={donorCardClass}>Loading notifications…</p>:notifications.length===0?<div className={`${donorCardClass} flex flex-col items-center py-12`}><BellOff/><p>No notifications yet</p></div>:<ul className={`${donorCardClass} divide-y`}>{notifications.map(n=><li key={n.id} className="flex items-center justify-between gap-4 py-4"><button className="text-left" onClick={()=>{if(!n.isRead)void dispatch(markDonorNotificationReadThunk(n.id)); if(n.link)navigate(donorPath(n.link,donor.id))}}><span className={n.isRead?"text-blood-muted":"font-semibold text-blood-navy"}>{n.message}</span><span className="block text-xs text-blood-muted">{new Date(n.createdAt).toLocaleString()}</span></button>{!n.isRead&&<span className="h-2 w-2 rounded-full bg-blood-primary"/>}</li>)}</ul>}</section>
}
export default DonorNotifications
