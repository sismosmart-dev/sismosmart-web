import type { SiteCopy } from "@/lib/site";

export const enCopy: SiteCopy = {
  accessibility: {
    skipToContent: "Skip to content",
  },
  meta: {
    title: "Seismic monitoring for your building",
    description:
      "SismoSmart is a pre-launch building seismic monitor designed to record motion during shaking and give qualified engineers data for post-event review.",
  },
  navigation: {
    eyebrow: "Seismic monitoring for buildings",
    primaryCta: "Pilot application",
    links: [
      { label: "Technology", href: "/technology" },
      { label: "Product", href: "/product" },
      { label: "Pilot", href: "/pilot-program" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  hero: {
    badge: "Early-stage hardware startup",
    title: "We're building a device that measures how your building moves in an earthquake.",
    description:
      "SismoSmart is a wall-mounted device we're developing to measure and record building motion. It is still pre-launch: detection, notification, connectivity and performance will be validated in pilots. The goal is to leave a qualified engineer a useful motion record after shaking.",
    primaryCta: "Apply for pilot",
    secondaryCta: "Investor brief",
    tertiaryCta: "See the technology",
    primaryHref: "/pilot-program",
    secondaryHref: "/investors",
    tertiaryHref: "/technology",
    stats: [
      { label: "Mounting", value: "Wall-fixed" },
      { label: "Detection", value: "On-device" },
      { label: "Sampling target", value: "250 Hz, 3-axis" },
      { label: "Power target", value: "24 h battery" },
    ],
    deviceEyebrow: "The SismoSmart device",
    deviceTitle: "Planned 100 × 100 mm wall-mounted, mains-powered device",
    deviceDescription: "The design targets wall mounting, mains power, app pairing and an internet connection over Ethernet or Wi-Fi. Autonomous vibration recording and the features below still need pilot validation.",
    deviceSpecs: [
      "Three-axis motion sensing",
      "A siren that works without internet",
      "Target of at least 120 days of continuous recording",
      "Encryption of device data",
    ],
    meterTopLabel: "Detection",
    meterTopValue: "Validation pending",
    meterBottomLabel: "Data",
    meterBottomValue: "Encryption planned",
    imageAlt: "SismoSmart seismic monitoring device with status LED",
  },
  trust: {
    eyebrow: "Where we stand",
    title: "There are things this device cannot do.",
    description:
      "SismoSmart is still in its pilot phase. It aims to record what happens inside your building and turn that into data you can look at afterwards. We are not competing with national alerting systems or with the structural inspection that follows an earthquake; both stay where they are. We are trying to fill the gap between them.",
    items: [
      { label: "Stage", value: "Pilot" },
      { label: "Main job", value: "Motion recording" },
      { label: "Structural decision", value: "Stays with the engineer" },
    ],
  },
  howItWorks: {
    eyebrow: "How it works",
    title: "How setup and recording are planned",
    description:
      "In pilots we are testing whether the device can learn a building's normal vibration profile and separate unusual motion from everyday noise. False positives and missed events are still possible.",
    steps: [
      {
        title: "Mount it on a wall",
        description:
          "We plan to mount the device at a stable indoor point selected for the building and measurement objective. Placement and fixing instructions will be confirmed in pilots.",
      },
      {
        title: "Pair from the app",
        description:
          "Pairing will use Bluetooth. We're designing the device to connect over an Ethernet cable, or over Wi-Fi when no cable is plugged in. The app flow and connection reliability still need pilot testing.",
      },
      {
        title: "It learns the building",
        description:
          "In pilots we are trying to build a baseline from ordinary vibration such as traffic and wind. We won't call the method reliable until it has field evidence.",
      },
      {
        title: "It notifies you when shaking starts",
        description:
          "When shaking passes a set threshold, the device is meant to sound its own siren and, if it is online, notify your phone. Siren delay and false alarms will be measured in lab and field tests.",
      },
      {
        title: "It records the event",
        description:
          "We're targeting at least 120 days of continuous recording on a card inside the device. Event records will be stored on the device first and uploaded to the cloud when there is a connection. We won't present this as a working feature until pilots have tested the full path.",
      },
      {
        title: "More than one device",
        description:
          "Several devices may give useful evidence on motion between floors and on matching events. Accuracy and the effect on false alarms still need pilot data.",
      },
    ],
  },
  features: {
    eyebrow: "What it does",
    title: "Features we're developing",
    description:
      "Our priority is recording how a building moves during shaking. Notifications, longer-term tracking and reports remain goals to be tested in pilot projects.",
    items: [
      {
        accent: "01",
        title: "Shaking detection",
        description:
          "The current design targets an ADXL355-class MEMS sensor and 250 Hz three-axis sampling. Bench and pilot evidence are still required for detection and performance claims.",
      },
      {
        accent: "02",
        title: "Siren and app notifications",
        description:
          "We're targeting a siren that sounds within 1 second of shaking passing the threshold. It won't depend on the internet or a phone, while notifications will need a connection. SismoSmart is not an emergency service or an official warning system; follow official alerts and emergency guidance.",
      },
      {
        accent: "03",
        title: "Tracking building vibration",
        description:
          "A change in measured vibration characteristics may give engineers additional evidence over time. It is not a diagnosis and cannot determine whether a building is safe.",
      },
      {
        accent: "04",
        title: "Post-event reports",
        description:
          "The planned post-event report aims to summarize measured motion for qualified review. Its contents and interpretation will be validated in pilots.",
      },
      {
        accent: "05",
        title: "Temperature and humidity readings",
        description:
          "Environmental sensing is designed to help engineers separate seasonal effects from other changes. It does not by itself identify damage.",
      },
      {
        accent: "06",
        title: "Comparing records across devices",
        description:
          "Matching events across several devices is a design goal. Its effect on confirmation time and false alarms has not yet been shown in pilot evidence.",
      },
    ],
  },
  demo: {
    eyebrow: "Data flow",
    title: "Planned data flow from device to phone",
    description: "Local measurement and secure transfer when connected are design targets. Device security, reporting and long-term trend views still need pilot validation.",
    previewLabel: "Building record",
    networkLabel: "Neighborhood mesh",
    sensorLabel: "Device",
    sensorValue: "Example status",
    eventLabel: "Last event",
    eventValue: "Example event record",
    bullets: [
      "The current design targets an ADXL355-class sensor, 250 Hz three-axis sampling and a documented noise objective; final performance awaits a frozen bill of materials and bench evidence.",
      "Requirements for device data access and processing, including any necessary personal information, are not finalized and must be defined before pilot data collection.",
      "The design aims to provide motion records for qualified engineering review, not safety decisions.",
    ],
    cta: "See the technology",
    ctaHref: "/technology",
  },
  proof: {
    eyebrow: "Pilot path",
    title: "We want to try this in a handful of real buildings first.",
    description:
      "Before we scale the product we want to see it in the field. Feedback from the first pilots will decide what the finished device looks like. For now we're talking to three groups.",
    cards: [
      {
        title: "Apartments",
        description:
          "Pilot device count, duration, ownership and commercial terms are agreed case by case. This page does not commit to free hardware or a fixed pilot term.",
        highlight: "Pilot terms agreed",
      },
      {
        title: "Campuses and factories",
        description:
          "We want to evaluate fixed measurements across several buildings. The dashboard and the number of devices per building are not finalized.",
        highlight: "Enterprise",
      },
      {
        title: "University partnerships",
        description:
          "Research access would require explicit pilot terms, privacy controls and a separate data-sharing agreement. It is not the default data flow.",
        highlight: "Research collaboration",
      },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Frequently asked questions",
    description:
      "If your question isn't here, write to info@sismosmart.com and we'll answer it. The full list is on the FAQ page.",
    items: [
      {
        title: "Will this device warn me before an earthquake?",
        description:
          "No. SismoSmart is not an earthquake early-warning service and does not promise advance warning. We're designing the siren to sound only after shaking has reached the device and passed a threshold. Official alerts remain the source for emergency warnings.",
      },
      {
        title: "How is this different from Google's earthquake alerts?",
        description:
          "Google's Android Earthquake Alerts uses accelerometer data from many phones to help detect earthquakes and send alerts. SismoSmart instead aims to record motion at a fixed point in a particular building. The two approaches serve different purposes.",
      },
      {
        title: "Can a single device tell me my building is safe?",
        description:
          "It can't. An engineer decides whether a building is safe. The device leaves that engineer solid data to work from.",
      },
      {
        title: "Is installation difficult?",
        description:
          "We're aiming for straightforward installation. Mounting, power, connection and pairing instructions will be finalized after pilot testing.",
      },
      {
        title: "What happens during a power or internet outage?",
        description:
          "We're designing the device to keep running and recording on battery for 24 hours when the power goes out, and to keep recordings on the device when the internet drops. The 24 hours is a target: actual battery life and upload after reconnection will be confirmed through hardware and pilot testing.",
      },
      {
        title: "When does it go on sale?",
        description:
          "There is no firm public sale date. SismoSmart remains pre-launch; pilot evidence, hardware readiness, certification and manufacturing will determine the schedule. Subscribe for confirmed updates.",
      },
    ],
  },
  newsletter: {
    eyebrow: "Get in touch",
    title: "Let's talk before launch.",
    description:
      "If you're a building manager who wants a pilot, an investor, or someone from a partner organization, tell us briefly what you're after. We'll point you to the right person.",
    inputLabel: "Email",
    placeholder: "you@company.com",
    button: "Send",
    consent:
      "I agree to receive emails about SismoSmart launch, pilot, and investor news.",
    note: "We use your email only for this purpose.",
    loading: "Sending...",
    success: "Your message reached us. We'll get back to you shortly.",
    error: "Something went wrong. Please try again.",
    missingEndpoint:
      "Form isn't connected yet. You can email info@sismosmart.com directly.",
    rateLimited:
      "Too many attempts. Please try again in a few minutes.",
  },
  footer: {
    legal: "SismoSmart. All rights reserved.",
  },
};
