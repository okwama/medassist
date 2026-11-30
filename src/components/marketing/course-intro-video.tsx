"use client"

import { useState } from "react"
import Image from "next/image"

interface CourseIntroVideoProps {
  posterUrl?: string
  videoUrl?: string
  instructorName?: string
  title?: string
  duration?: string
}

export function CourseIntroVideo({
  posterUrl = "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1280&q=80",
  videoUrl = "/media/purity-course-intro.mp4",
  instructorName = "Purity",
  title = "Meet Your Instructor: 60-Second Course Walkthrough",
  duration = "1:05 min",
}: CourseIntroVideoProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <div className="w-full max-w-4xl mx-auto my-12 px-4">
      <div className="text-center mb-6">
        <span className="inline-block bg-[#e6f6f6] text-[#00A3A3] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
          Course Overview Video
        </span>
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h3>
        <p className="text-sm md:text-base text-gray-600 mt-1 max-w-2xl mx-auto">
          Hear directly from {instructorName} about what you will master, how live Zoom sessions work, and the real-world healthcare portfolio you will build.
        </p>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-gray-900 shadow-2xl border border-gray-200">
        {!isPlaying ? (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            className="group relative h-full w-full block cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#00A3A3]/50"
            aria-label={`Play introductory video with ${instructorName}`}
          >
            {/* Poster image with Next.js optimization */}
            <Image
              src={posterUrl}
              alt={`${instructorName} presenting the Medical Virtual Assistant Programme`}
              fill
              sizes="(max-width: 768px) 100vw, 896px"
              className="object-cover transition-transform duration-500 group-hover:scale-105 filter brightness-90"
              priority={false}
            />

            {/* Subtle gradient vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity group-hover:opacity-90" />

            {/* Play Button & Badge */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className="size-16 md:size-20 rounded-full bg-[#00A3A3] text-white flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-[#008282]">
                <svg className="size-7 md:size-8 translate-x-0.5 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>

              <div className="mt-4 text-white">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                  ▶ Watch {instructorName}'s Intro ({duration})
                </span>
              </div>
            </div>

            {/* Lower info overlay */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end text-white text-xs md:text-sm">
              <div className="text-left bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
                <p className="font-semibold">{instructorName} · Lead Instructor</p>
                <p className="text-gray-300 text-[11px]">US Healthcare Virtual Assistant Specialist</p>
              </div>
              <div className="bg-black/60 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-white/10 text-[11px] text-gray-300 font-mono">
                {duration}
              </div>
            </div>
          </button>
        ) : (
          /* Video Player with captions and explicit dimensions */
          <video
            controls
            autoPlay
            width={1280}
            height={720}
            preload="metadata"
            className="h-full w-full object-cover"
          >
            <source src={videoUrl} type="video/mp4" />
            <track
              src="/captions/purity-intro-en.vtt"
              kind="captions"
              srcLang="en"
              label="English Captions"
              default
            />
            Your browser does not support HTML5 video.
          </video>
        )}
      </div>
    </div>
  )
}
