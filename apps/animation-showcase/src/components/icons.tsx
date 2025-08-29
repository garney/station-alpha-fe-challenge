import { IoAirplaneSharp } from "react-icons/io5";
import { FaPlane } from "react-icons/fa";
import { MdFlightTakeoff } from "react-icons/md";
import { LuPlane } from "react-icons/lu";

export const ICONS = {
    "io:plane": IoAirplaneSharp,
    "fa:plane": FaPlane,
    "md:flight": MdFlightTakeoff,
    "lu:plane": LuPlane,
} as const;

export type IconName = keyof typeof ICONS;
