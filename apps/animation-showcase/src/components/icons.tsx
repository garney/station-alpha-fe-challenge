import { IoAirplaneSharp } from "react-icons/io5";
import { FaPlane } from "react-icons/fa";
import { MdFlightTakeoff } from "react-icons/md";
import { LuPlane } from "react-icons/lu";
import { FaCheck } from "react-icons/fa6";

export const ICONS = {
    "io:plane": IoAirplaneSharp,
    "fa:plane": FaPlane,
    "md:flight": MdFlightTakeoff,
    "lu:plane": LuPlane,
    "fa:check": FaCheck,
} as const;

export type IconName = keyof typeof ICONS;
