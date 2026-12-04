import React from 'react';
import type { CandidateProfile } from '../cvParser';

interface ProfileCardProps {
  profile: CandidateProfile;
}

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
    <span className={`text-sm ${value === 'Not found in CV' ? 'text-gray-400 italic' : 'text-gray-800'}`}>
      {value}
    </span>
  </div>
);

const SectionHeader: React.FC<{ title: string; icon: React.ReactNode }> = ({ title, icon }) => (
  <div className="flex items-center gap-2 mb-3">
    <span className="text-blue-600">{icon}</span>
    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
  </div>
);

const Tag: React.FC<{ text: string; color?: 'blue' | 'purple' | 'green' }> = ({
  text,
  color = 'blue',
}) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
    green: 'bg-green-100 text-green-700',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}>
      {text}
    </span>
  );
};

export const ProfileCard: React.FC<ProfileCardProps> = ({ profile }) => {
  const hasEducation = profile.education.length > 0;
  const hasExperience = profile.experience.length > 0;
  const hasTechSkills = profile.technicalSkills.length > 0;
  const hasSoftSkills = profile.softSkills.length > 0;
  const hasCerts = profile.certifications.length > 0;
  const hasProjects = profile.projects.length > 0;

  return (
    <div className="space-y-6">
      {/* Identity */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-600 font-semibold text-lg">
              {profile.fullName !== 'Not found in CV'
                ? profile.fullName.charAt(0).toUpperCase()
                : '?'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-900">
              {profile.fullName === 'Not found in CV' ? (
                <span className="text-gray-400 italic font-normal">Name not found</span>
              ) : (
                profile.fullName
              )}
            </h2>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Field label="Email" value={profile.email} />
              <Field label="Phone" value={profile.phone} />
            </div>
          </div>
        </div>
        {profile.summary !== 'Not found in CV' && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Summary</p>
            <p className="text-sm text-gray-700 leading-relaxed">{profile.summary}</p>
          </div>
        )}
      </div>

      {/* Skills */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader
          title="Technical Skills"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          }
        />
        {hasTechSkills ? (
          <div className="flex flex-wrap gap-2">
            {profile.technicalSkills.map((s) => <Tag key={s} text={s} color="blue" />)}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">Not found in CV</p>
        )}

        <div className="mt-4 pt-4 border-t border-gray-100">
          <SectionHeader
            title="Soft Skills"
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
              </svg>
            }
          />
          {hasSoftSkills ? (
            <div className="flex flex-wrap gap-2">
              {profile.softSkills.map((s) => <Tag key={s} text={s} color="purple" />)}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">Not found in CV</p>
          )}
        </div>
      </div>

      {/* Education */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader
          title="Education"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path d="M12 14l9-5-9-5-9 5 9 5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
              <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </svg>
          }
        />
        {hasEducation ? (
          <div className="space-y-3">
            {profile.education.map((edu, i) => (
              <div key={i} className="flex justify-between items-start gap-2">
                <div>
                  <p className="text-sm font-medium text-gray-800">{edu.institution}</p>
                  {edu.degree && <p className="text-xs text-gray-500">{edu.degree}</p>}
                </div>
                {edu.year && (
                  <span className="text-xs text-gray-400 whitespace-nowrap">{edu.year}</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">Not found in CV</p>
        )}
      </div>

      {/* Work Experience */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <SectionHeader
          title="Work Experience"
          icon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        />
        {hasExperience ? (
          <div className="space-y-4">
            {profile.experience.map((exp, i) => (
              <div key={i} className="border-l-2 border-blue-200 pl-3">
                <p className="text-sm font-medium text-gray-800">{exp.role}</p>
                {exp.company && <p className="text-xs text-gray-600">{exp.company}</p>}
                {exp.duration && <p className="text-xs text-gray-400 mt-0.5">{exp.duration}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">Not found in CV</p>
        )}
      </div>

      {/* Certifications & Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <SectionHeader
            title="Certifications"
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            }
          />
          {hasCerts ? (
            <ul className="space-y-1">
              {profile.certifications.map((c, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">✓</span> {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic">Not found in CV</p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <SectionHeader
            title="Projects"
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            }
          />
          {hasProjects ? (
            <ul className="space-y-1">
              {profile.projects.map((p, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">▸</span> {p}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400 italic">Not found in CV</p>
          )}
        </div>
      </div>
    </div>
  );
};
