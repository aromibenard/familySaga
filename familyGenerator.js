// A story rich dataset simulating multi-generational family 
// with events, lifespan, migrations and more.

import { faker } from '@faker-js/faker';
import fs from 'fs';
import cliProgress from 'cli-progress';

// ======================
// CONFIGURATION
// ======================

const TOTAL_EVENTS = 5_000_000

const OUTPUT_FILE = 'familyDataset.jsonl';

const EVENT_TYPES = [
    'birth',
    'marriage',
    'job_change',
    'migration',
    'inheritance',
    'death',
    'graduation',
    'divorce',
    'military_service',
    'business_started',
    'business_closed',
    'adoption',
    'family_reunion',
]

// ======================
// UTILITY FUNCTIONS
// ======================

// Generate random famiy ID (so we can group events into families)
function randomFamilyId() {
    return faker.number.int({ min: 1, max: 100_000 }); // 100k families
}

// pick a random event type
function randomEventType() {
    return EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)];
}

// Generate event data depending on event type
function generateEventDetails(eventType) {
    switch (eventType) {
        case 'birth':
            return {
                childName: faker.person.fullName(),
                location: faker.location.city(),
                hospital: faker.company.name() + ' Hospital',
            };
        case 'marriage':
            return {
                spouseName: faker.person.fullName(),
                location: faker.location.city(),
                date: faker.date.past({
                    years: 30,
                }).toISOString()
            };
        case 'job_change':
            return {
                newJob: faker.person.jobTitle(),
                company: faker.company.name(),
                salary: faker.number.int({ min: 20_000, max: 200_000 })
            };
        case 'migration':
            return {
                from: faker.location.city(),
                to: faker.location.city(),
                reason: faker.helpers.arrayElement([
                    'work', 'study', 'war', 'climate', 'family', 'adventure'
                ]),
            };
        case 'inheritance':
            return {
                amount: faker.number.int({ min: 1_000, max: 1_000_000 }),
                fromRelative: faker.helpers.arrayElement([
                    'grandparent', 'aunt', 'uncle', 'father', 'mother'
                ]),
            };
        case 'death':
            return {
                cause: faker.helpers.arrayElement([
                    "natural causes",
                    "illness",
                    "accident",
                    "war",
                    "unknown",
                ]),
                age: faker.number.int({ min: 0, max: 100 }),
            };
        case "graduation":
            return {
                degree: faker.helpers.arrayElement([
                    "High School",
                    "Bachelor's",
                    "Master's",
                    "PhD",
                    "Diploma",
                ]),
                institution: faker.company.name() + " University",
            };
        case "divorce":
            return {
                reason: faker.helpers.arrayElement([
                    "irreconcilable differences",
                    "infidelity",
                    "financial issues",
                    "other",
                ]),
                year: faker.date.past({ years: 20 }).getFullYear(),
            };
        case "military_service":
            return {
                branch: faker.helpers.arrayElement([
                    "Army",
                    "Navy",
                    "Air Force",
                    "Marines",
                    "Peacekeeping",
                ]),
                durationYears: faker.number.int({ min: 1, max: 20 }),
            };
            case "business_started":
                return {
                    businessName: faker.company.name(),
                    industry: faker.commerce.department(),
                };
            case "business_closed":
                return {
                    businessName: faker.company.name(),
                    reason: faker.helpers.arrayElement([
                        "bankruptcy",
                        "retirement",
                        "market changes",
                        "new opportunity",
                    ]),
                };
            case "adoption":
                return {
                    childName: faker.person.fullName(),
                    ageAtAdoption: faker.number.int({ min: 0, max: 15 }),
                    country: faker.location.country(),
                };
            case "family_reunion":
                return {
                    attendees: faker.number.int({ min: 10, max: 300 }),
                    location: faker.location.city(),
                    year: faker.date.past({ years: 50 }).getFullYear(),
                };
        default:
            return {};
    }
}


// ===========================
// MAIN DATA GENERATION LOGIC
// ===========================

async function generatefamilyData() {
    console.log("📊 Starting family dataset generation...");
    console.log(`📁 Writing ${TOTAL_EVENTS.toLocaleString()} events to ${OUTPUT_FILE}\n`);

    const writeStream = fs.createWriteStream(OUTPUT_FILE)

    // Progress bar setup
    const bar = new cliProgress.SingleBar(
        {
            format: "Progress |{bar}| {percentage}% || {value}/{total} Events",
            barCompleteChar: "\u2588",
            barIncompleteChar: "\u2591",
            hideCursor: true,
        },
        cliProgress.Presets.shades_classic
    );

    bar.start(TOTAL_EVENTS, 0);


    for (let i = 0; i < TOTAL_EVENTS; i++) {
        const eventType = randomEventType()
        const event = {
            id: i + 1,
            familyId: randomFamilyId(),
            personName: faker.person.fullName(),
            eventType,
            timestamp: faker.date.past({ years: 100 }).toISOString(),
            details: generateEventDetails(eventType),
        };

        // Write event as JSONL (1 JSON per line, great for big data tools)
        writeStream.write(JSON.stringify(event) + "\n");

        // Update progress bar every 10k steps to avoid slowing down
        if (i % 10_000 === 0) {
            bar.update(i);
        }
    }

    bar.update(TOTAL_EVENTS);
    bar.stop();

    writeStream.end(() => {
        console.log("\n✅ Dataset generation complete!");
    });
}

generatefamilyData()