'use client';

export default function EzCalProject() {
  return (
    <div
      className="h-[300px] rounded-lg shadow-lg flex flex-col justify-between p-4 relative bg-cover bg-center"
      style={{
        // TODO: Replace with actual ezCal background image
        backgroundImage: "url('/assets/images/ezcal-placeholder.webp')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Overlay to reduce brightness */}
      <div
        className="absolute inset-0 bg-black opacity-30 rounded-lg"
        style={{ zIndex: 1 }}
      ></div>

      {/* Project Content */}
      <div className="relative z-10">
        {/* Award Badge */}
        <div className="mb-2">
          <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">
            🏆 Google Hackathon Winner
          </span>
        </div>

        {/* Project Title */}
        <h3
          className="text-xl font-bold tracking-tight text-black mb-4 px-2 py-1 rounded-md"
          style={{
            backgroundColor: 'white',
            display: 'inline-block',
          }}
        >
          ezCal - AI Calendar Automation
        </h3>

        {/* Skills Section */}
        <div className="flex flex-wrap gap-2 mb-4">
          {['React', 'TypeScript', 'Firebase', 'Gemini AI', 'Chrome Extension'].map((skill) => (
            <span
              key={skill}
              className="bg-white text-black px-3 py-1 rounded-md text-sm font-medium"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <a
            href="https://devpost.com/software/ezcal"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-black px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition"
          >
            Devpost
          </a>
          <a
            href="https://github.com/MC6527medhansh/ezCal"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-black px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition"
          >
            Source
          </a>
        </div>
      </div>
    </div>
  );
}