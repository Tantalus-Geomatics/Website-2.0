import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import HubTemplate, { HubService } from '../templates/HubTemplate';
import { isValidLocation, LOCATION_GEO_DATA, getLocationDisplayName, type ValidLocation } from '../config/locations';
import { LOCATION_IMAGES_MAP } from '../config/resourceMapping';
import PageShell from '../components/PageShell';
import SEO from '../components/SEO';

const localizedModules = import.meta.glob('../content/services/*/*.mdx');
const SITE_URL = 'https://www.tantalusgeomatics.com';

const WHISTLER_HUB_PHOTOS = [
  {
    src: '/images/black-tusk.webp',
    alt: 'The Black Tusk, a rock spire above snow-covered peaks near Whistler.',
  },
  {
    src: '/images/tree.webp',
    alt: 'A sunlit rocky peak above a forested mountain valley.',
  },
  {
    src: '/images/whistler/hub-forest-road.webp',
    alt: 'A gravel road through a stand of tall conifers.',
  },
];

const PEMBERTON_HUB_PHOTOS = [
  {
    src: '/images/mt-currie.webp',
    alt: 'A gravel track across a green field, with a snow-covered mountain range beyond.',
  },
];

const WEST_VANCOUVER_HUB_PHOTOS = [
  {
    src: '/images/west-vancouver.webp',
    alt: 'A rocky, tree-covered point beside calm water, with a ferry and mountains beyond.',
  },
];

const DISTRICT_NORTH_VANCOUVER_HUB_PHOTOS = [
  {
    src: '/images/district-north-vancouver/20261102_161727.webp',
    alt: 'A total station on a yellow tripod, with conifers and snow-covered mountains beyond.',
  },
];

const SQUAMISH_HUB_PHOTOS = [
  {
    src: '/images/squamish/hub-valley.webp',
    alt: 'A rock bluff and a transmission tower beside a cleared roadside, with conifers and snow-covered mountains beyond.',
  },
  {
    src: '/images/squamish/hub-survey-rod.webp',
    alt: 'GNSS receiver on a tripod in brush beside a river, with forest and mountains beyond.',
  },
  {
    src: '/images/squamish/hub-excavator.webp',
    alt: 'An excavator beside a gravel pad, with a survey tripod, pink paint marks and a sports field beyond.',
  },
];

// Previous hero subtitles. The meta description is separate so this visible line stays as it was.
const HUB_HERO: Partial<Record<ValidLocation, string>> = {
  squamish: 'Land surveying by a BC Land Surveyor (BCLS) in Squamish, BC — boundary surveys, topographic site plans, and subdivision plans for District of Squamish applications.',
  whistler: 'Land surveying by a BC Land Surveyor (BCLS) in Whistler, BC — strata conversions, easement plans, and topographic surveys tailored to Resort Municipality of Whistler permitting requirements.',
  pemberton: 'Land surveying by a BC Land Surveyor (BCLS) in Pemberton, BC — for the Village of Pemberton and for Squamish-Lillooet Regional District Electoral Area C.',
  'west-vancouver': 'Land surveying by a BC Land Surveyor (BCLS) in West Vancouver, BC — for the District of West Vancouver.',
  'district-north-vancouver': 'Land surveying by a BC Land Surveyor (BCLS) in the District of North Vancouver — boundary surveys, topographic site plans, and subdivision plans for District permits.',
  'city-north-vancouver': 'Land surveying by a BC Land Surveyor (BCLS) in the City of North Vancouver — building location surveys, lot consolidations, and strata plans tailored to CNV Community Development permitting requirements.',
};

// One distinct clause per hub so this paragraph is not the same sentence in every town.
const HUB_WORK: Record<ValidLocation, string> = {
  squamish: 'boundary surveys, topographic site plans, subdivision plans and strata plans for District of Squamish permits',
  whistler: 'boundary surveys, topographic site plans, subdivision plans and strata plans, including strata conversions, for the Resort Municipality of Whistler',
  pemberton: 'boundary, topographic and subdivision surveys for Village of Pemberton and SLRD applications',
  lillooet: 'boundary surveys, topographic mapping and legal plans for District of Lillooet applications',
  'west-vancouver': 'boundary, topographic and building location surveys for District of West Vancouver permits',
  'bowen-island': 'boundary surveys, topographic site plans and legal plans for Bowen Island Municipality',
  'britannia-beach': 'boundary, topographic and legal surveys for SLRD planning applications just south of Squamish',
  'furry-creek': 'boundary, topographic and construction surveys for Squamish-Lillooet Regional District approvals',
  'district-north-vancouver': 'boundary surveys, topographic site plans, and subdivision and strata plans for District of North Vancouver permits',
  'city-north-vancouver': 'building location surveys, lot consolidations and strata plans for CNV permit applications',
  gibsons: 'boundary, topographic and legal surveys for Town of Gibsons permit applications',
  sechelt: 'boundary, topographic and legal plans for District of Sechelt development applications',
  'powell-river': 'boundary and topographic plans for the City of Powell River and qathet Regional District',
  'the-sea-to-sky': 'legal, topographic and construction surveys from Squamish through Whistler to Pemberton',
};

function buildHubMeta(locationSlug: ValidLocation) {
  const geoData = LOCATION_GEO_DATA[locationSlug];
  const displayName = getLocationDisplayName(locationSlug);
  const hubTitle = geoData.hubTitle || `${displayName} Land Surveying Hub`;
  const metaDescription = geoData.metaDescription
    || `Land surveying by a BC Land Surveyor (BCLS) in ${displayName}, BC — boundary surveys, topographic mapping, and legal plans tailored to ${geoData.localAuthorityName || 'local authority'} permitting requirements.`;
  const heroDescription = HUB_HERO[locationSlug]
    || `Land surveying by a BC Land Surveyor (BCLS) in ${displayName}, BC — boundary surveys, topographic mapping, and legal plans tailored to ${geoData.localAuthorityName || 'local authority'} permitting requirements.`;

  return {
    geoData,
    displayName,
    hubTitle,
    metaDescription,
    heroDescription,
    canonicalUrl: `${SITE_URL}/${locationSlug}/`,
  };
}

export default function DynamicLocationHome() {
  const { locationSlug } = useParams<{ locationSlug: string }>();
  const [services, setServices] = useState<HubService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!locationSlug || !isValidLocation(locationSlug)) {
      setLoading(false);
      return;
    }

    const loadServices = async () => {
      setLoading(true);
      const loadedServices: HubService[] = [];

      const prefix = `../content/services/${locationSlug}/`;
      const matchingKeys = Object.keys(localizedModules).filter(key => key.startsWith(prefix));

      for (const key of matchingKeys) {
        try {
          const mod = await (localizedModules[key] as () => Promise<any>)();
          const meta = mod.frontmatter || mod.metadata || {};
          const serviceSlug = key.replace(prefix, '').replace(/\.mdx$/, '');

          loadedServices.push({
            title: meta.title || serviceSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            href: `/${locationSlug}/services/${serviceSlug}/`,
            description: meta.description || `Professional land surveying services in ${LOCATION_GEO_DATA[locationSlug].locality}.`
          });
        } catch (err) {
          console.error(`Failed to load service module for key ${key}:`, err);
        }
      }

      loadedServices.sort((a, b) => a.title.localeCompare(b.title));
      setServices(loadedServices);
      setLoading(false);
    };

    loadServices();
  }, [locationSlug]);

  if (!locationSlug || !isValidLocation(locationSlug)) {
    return (
      <PageShell>
        <div className="min-h-screen flex flex-col items-center justify-center text-white bg-brand-black px-4">
          <h1 className="text-6xl font-bold mb-4 text-brand-green">404</h1>
          <p className="text-xl mb-8 text-slate-300">Location not found</p>
          <Link to="/" className="px-6 py-3 bg-brand-green hover:bg-brand-green-light text-black font-semibold rounded-full transition-all">
            Back to Home
          </Link>
        </div>
      </PageShell>
    );
  }

  const { geoData, displayName, hubTitle, metaDescription, heroDescription, canonicalUrl } = buildHubMeta(locationSlug);
  const localAuthorityName = geoData.localAuthorityName;
  const municipalLink = geoData.municipalLink;
  const locationImages = LOCATION_IMAGES_MAP[locationSlug] || [];

  if (loading) {
    return (
      <PageShell>
        <SEO
          title={`${hubTitle} | Tantalus Geomatics Land Surveying`}
          description={metaDescription}
          canonicalUrl={canonicalUrl}
        />
        <div className="min-h-screen flex items-center justify-center text-white bg-brand-black">
          <div className="animate-pulse text-brand-green text-xl">Loading location hub...</div>
        </div>
      </PageShell>
    );
  }

  return (
    <HubTemplate
      title={hubTitle}
      description={heroDescription}
      metaDescription={metaDescription}
      canonicalUrl={canonicalUrl}
      relatedServices={services}
      locationName={displayName}
      localAuthorityName={localAuthorityName}
      municipalLink={municipalLink}
      locationImages={locationSlug === 'squamish' ? SQUAMISH_HUB_PHOTOS : locationSlug === 'whistler' ? WHISTLER_HUB_PHOTOS : locationSlug === 'pemberton' ? PEMBERTON_HUB_PHOTOS : locationSlug === 'west-vancouver' ? WEST_VANCOUVER_HUB_PHOTOS : locationSlug === 'district-north-vancouver' ? DISTRICT_NORTH_VANCOUVER_HUB_PHOTOS : locationImages}
      galleryImages={locationSlug === 'squamish' ? SQUAMISH_HUB_PHOTOS : locationSlug === 'whistler' ? WHISTLER_HUB_PHOTOS : locationSlug === 'pemberton' ? PEMBERTON_HUB_PHOTOS : locationSlug === 'west-vancouver' ? WEST_VANCOUVER_HUB_PHOTOS : locationSlug === 'district-north-vancouver' ? DISTRICT_NORTH_VANCOUVER_HUB_PHOTOS : undefined}
      heroImageAlt={locationSlug === 'whistler' ? WHISTLER_HUB_PHOTOS[0].alt : locationSlug === 'pemberton' ? PEMBERTON_HUB_PHOTOS[0].alt : locationSlug === 'west-vancouver' ? WEST_VANCOUVER_HUB_PHOTOS[0].alt : locationSlug === 'district-north-vancouver' ? DISTRICT_NORTH_VANCOUVER_HUB_PHOTOS[0].alt : undefined}
    >
      {locationSlug === 'squamish' ? (
        <>
          <h2>Professional Land Surveying in Squamish, BC</h2>
          <p>
            Tantalus Geomatics is based in Squamish. A BC Land Surveyor prepares boundary surveys, topographic site plans, and subdivision and strata plans, including the plans that go with District of Squamish building permit and subdivision applications.
          </p>
          <p>
            A topographic survey or site plan is a drawing of the ground for a designer or a permit. It is not a plan deposited at the Land Title Office. What that drawing covers in Squamish is on the <Link to="/squamish/services/topographic-surveys-and-site-plans/">topographic surveys</Link> page.
          </p>
        </>
      ) : locationSlug === 'pemberton' ? (
        <>
          <h2>Professional Land Surveying in Pemberton, BC</h2>
          <p>
            Tantalus Geomatics prepares boundary surveys, topographic site plans, and subdivision and strata plans in Pemberton. Inside the Village, Council appoints the approving officer. In the surrounding Squamish-Lillooet Regional District, the provincial approving officer approves a subdivision, and the regional district reviews it.
          </p>
          <p>
            A topographic survey or site plan is a drawing of the ground for a designer or a permit. It is not a plan deposited at the Land Title Office. What that drawing covers is on the <Link to="/pemberton/services/topographic-surveys-and-site-plans/">topographic surveys</Link> page.
          </p>
        </>
      ) : locationSlug === 'west-vancouver' ? (
        <>
          <h2>Professional Land Surveying in West Vancouver, BC</h2>
          <p>
            Tantalus prepares boundary surveys, topographic site plans, and subdivision and strata plans for the District of West Vancouver. The District's approving officer, appointed by council, approves a subdivision. A building permit also needs a development permit when the lot is in an official community plan development permit area.
          </p>
          <p>
            A topographic survey or site plan is a drawing of the ground for a designer or a permit. It is not a plan deposited at the Land Title Office. What that drawing covers is on the <Link to="/west-vancouver/services/topographic-surveys-and-site-plans/">topographic surveys</Link> page.
          </p>
        </>
      ) : locationSlug === 'district-north-vancouver' ? (
        <>
          <h2>Professional Land Surveying in the District of North Vancouver, BC</h2>
          <p>
            Tantalus Geomatics prepares boundary surveys, topographic site plans, and subdivision and strata plans for the District of North Vancouver. The approving officer under the Land Title Act, section 77, decides a subdivision. A simple two-lot subdivision is roughly six months, from a preliminary application to a detailed one.
          </p>
          <p>
            A topographic survey or site plan is a drawing of the ground for a designer or a permit. It is not a plan deposited at the Land Title Office. Building permits follow Construction Bylaw 8271 and the District's Master Requirements List. What a site plan covers is on the <Link to="/district-north-vancouver/services/topographic-surveys-and-site-plans/">topographic surveys</Link> page.
          </p>
        </>
      ) : locationSlug === 'whistler' ? (
        <>
          <h2>Professional Land Surveying in Whistler, BC</h2>
          <p>
            Tantalus Geomatics prepares boundary surveys, topographic site plans, and subdivision and strata plans for the Resort Municipality of Whistler, including strata conversions of buildings that have already been occupied.
          </p>
          <p>
            A topographic survey or site plan is a drawing of the ground for a designer or a permit. It is not a plan deposited at the Land Title Office. What that drawing covers in Whistler is on the <Link to="/whistler/services/topographic-surveys-and-site-plans/">topographic surveys</Link> page. Strata conversions are on the <Link to="/whistler/services/strata-surveys/">strata surveys</Link> page.
          </p>
        </>
      ) : (
        <>
          <h2>Professional Land Surveying in {displayName}, BC</h2>
          <p>
            Tantalus Geomatics provides comprehensive land surveying and geomatics services across {displayName} and the surrounding region. Our team of British Columbia Land Surveyors (BCLS) and Professional Engineers (P.Eng.) prepares {HUB_WORK[locationSlug]}.
          </p>
          <p>
            Whether you are planning a residential build, a commercial development, or a complex subdivision, we work closely with local architects, builders, and municipal planning staff to ensure full compliance with local zoning bylaws and development guidelines.
          </p>
        </>
      )}
    </HubTemplate>
  );
}
