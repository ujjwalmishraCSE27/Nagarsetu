import { motion } from "framer-motion";
import { MapPinned, Phone } from "lucide-react";
import { municipalDirectory, wardDirectory } from "../data/dummyData";
const prayagrajMapEmbed =
  "https://www.openstreetmap.org/export/embed.html?bbox=81.7600%2C25.3800%2C81.9300%2C25.5000&layer=mapnik&marker=25.4448%2C81.8432";
const prayagrajMapLink =
  "https://www.openstreetmap.org/?mlat=25.4448&mlon=81.8432#map=12/25.4448/81.8432";

const HeroMapSection = () => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8, delay: 0.14 }}
    className="mt-8 rounded-[2rem] bg-white/72 p-6 shadow-[0_24px_70px_-28px_rgba(37,99,235,0.2)] backdrop-blur-md sm:p-8"
  >
    <div className="flex flex-col gap-4 pb-6 lg:flex-row lg:items-start lg:justify-between">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">
          Prayagraj Nagar Nigam Wards
        </p>
        <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Ward directory and parshad contacts
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
          A basic, practical ward information panel with publicly listed
          ward names, councilors, contact details, and city map context.
        </p>
      </div>
      <div className="rounded-full bg-blue-50/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700 backdrop-blur-sm">
        Official public info
      </div>
    </div>

    <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:items-start">
      <div className="flex h-full flex-col rounded-[1.5rem] bg-slate-50/80 p-5 backdrop-blur-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-100">
            <MapPinned className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-700">
              Main office
            </p>
            <h3 className="font-display mt-1 text-lg font-bold tracking-tight text-slate-950">
              Prayagraj Municipal Corporation
            </h3>
          </div>
        </div>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          {municipalDirectory.office}
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Phone className="h-4 w-4 text-blue-700" />
          {municipalDirectory.phone}
        </div>
        <p className="mt-2 text-sm text-slate-600">{municipalDirectory.email}</p>

        <div className="mt-5 overflow-hidden rounded-[1.5rem] bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-700">
              Prayagraj city map
            </p>
            <a
              href={prayagrajMapLink}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              Open full map
            </a>
          </div>
          <iframe
            title="Prayagraj city map"
            src={prayagrajMapEmbed}
            className="h-[220px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-700">
            Important helplines
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {municipalDirectory.helplines.map((item) => (
              <div
                key={item}
                className="rounded-2xl bg-white/90 px-4 py-3 text-sm font-medium leading-6 text-slate-700 shadow-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex h-full flex-col rounded-[1.5rem] bg-slate-50/80 p-5 backdrop-blur-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-700">
          Ward list snapshot
        </p>
        <div className="mt-4 grid h-[640px] content-start gap-3 overflow-y-auto pr-1">
          {wardDirectory.map((ward) => (
            <div
              key={ward.ward}
              className="rounded-2xl bg-white/90 p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                    {ward.ward}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold tracking-tight text-slate-950">
                    {ward.name}
                  </h3>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  Parshad
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                {ward.councilor}
              </p>
              <p className="mt-1 text-sm text-slate-600">Contact: {ward.contact}</p>
              <p className="mt-2 text-xs leading-6 text-slate-500">{ward.address}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </motion.div>
);

export default HeroMapSection;
