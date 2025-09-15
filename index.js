import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { gql } from 'graphql-tag';

const typeDefs = gql`
  ########################
  # Practitioner schema
  ########################
  type PractitionerRole {
    practitioner: Practitioner!
  }

  type Practitioner {
    id: ID!
    networkStatus:String,
    active: Boolean
    birthDate: String
    pracIndv: PracIndv
    pracIdentifier: [PracIdentifier!]!
  }

  type PracIndv {
    gender: String
    provNames: [ProvName!]!
    provQualification: [ProvQualification!]!
  }

  type ProvName {
    firstName: String
    middleName: String
    lastName: String
    suffix: String
    useType: String
  }

  type CodeDesc {
    code: String
    description: String
  }

  type ProvQualification {
    codeDesc: CodeDesc
    deaActive: Boolean
    degreePrimaryInd: Boolean
    degreeActiveCode: String
    startDate: String
    endDate: String
  }

  type PracIdentifier {
    identifierType: String
    identifierValue: String
    startDate: String
    endDate: String
  }

  ########################
  # Facility schema
  ########################
  type ProviderKey {
    addressId: String
    taxId: String
    providerId: String
  }

  type SourceSystem {
    providerSourceCode: String
    memberSourceCode: String
  }

  type TaxonomyCode {
    codeDesc: CodeDesc
    startDate: String
    endDate: String
    primaryIndicator: Boolean
  }

  type ProvIdentifier {
    identifierType: String
    identifierValue: String
    startDate: String
    endDate: String
  }

  type OrgType {
    code: String
    description: String
  }

  type OrgIdentifier {
    identifierType: String
    identifierValue: String
    startDate: String
    endDate: String
  }

  type NdbSpecialityData {
    codeDesc: CodeDesc
    startDate: String
    endDate: String
    primaryIndicator: Boolean
  }

  type Organization {
    id: ID!
    active: Boolean
    orgName: String
    orgType: OrgType
    orgIdentifier: [OrgIdentifier!]!
    ndbSpecialityData: [NdbSpecialityData!]!
  }

  type AddressType {
    code: String
    description: String
  }

  type Address {
    acceptingNewPatients: Boolean
    addressPrimaryInd: Boolean
    addressId: String
    addressLine1: String
    addressLine2: String
    city: String
    county: String
    state: String
    addressType: AddressType
    zipCode: String
  }

  type TeleHealthType {
    code: String
    description: String
  }

  type TeleHealth {
    teleHealthType: TeleHealthType
    teleHealthScheduleType: TeleHealthType
    teleHealthPatientType: TeleHealthType
    teleHealthActive: Boolean
    contractOrgCode: String
  }

  type TelecomType {
    telecomId: String
    telecomUseType: String
    telecomType: String
    telecomNbr: String
    preferredRank: Int
  }

  type HoursOfOperation {
    daysOfWeek: [String!]!
    openingTime: String
    closingTime: String
  }

  type LocationIdentifier {
    identifierType: String
    identifierValue: String
    startDate: String
    endDate: String
  }

  type Location {
    id: ID!
    locationIdentifier: [LocationIdentifier!]!
    distance: [LocationIdentifier!]!
    address: Address
    teleHealth: TeleHealth
    telecomType: [TelecomType!]!
    hoursOfOperation: [HoursOfOperation!]!
  }

  type PractitionerRoleExtended {
    taxonomyCode: [TaxonomyCode!]!
    provIdentifiers: [ProvIdentifier!]!
    organization: Organization
    location: [Location!]!
  }

  type Speciality {
    code: String
    description: String
  }

  type NdbFacilityServiceCode {
    speciality: Speciality
    mhsaIndicator: Boolean
    specialSubTypeCode: String
  }

  type Facility {
    providerKey: ProviderKey
    sourceSystem: SourceSystem
    networkStatus: String
    practitionerRole: [PractitionerRoleExtended!]!
    ndbFacilityServiceCode: NdbFacilityServiceCode
  }

  ########################
  # Root Query
  ########################
  type Query {
    searchPractitioner: [PractitionerRole!]!
    searchFacility: [Facility!]!
  }
`;

// ---------------------
// Mock data - Practitioners
// ---------------------
const MOCK_PRACTITIONERS = [
  {
    networkStatus:'ACTIVE',
    id: 'p-1001',
    active: true,
    birthDate: '1980-04-12',
    pracIndv: {
      gender: 'male',
      provNames: [
        { firstName: 'Amit', middleName: '', lastName: 'Kumar', suffix: '', useType: 'official' }
      ],
      provQualification: [
        {
          codeDesc: { code: 'MBBS', description: 'Bachelor of Medicine, Bachelor of Surgery' },
          deaActive: false,
          degreePrimaryInd: true,
          degreeActiveCode: 'ACTIVE',
          startDate: '2004-06-01',
          endDate: null
        }
      ]
    },
    pracIdentifier: [
      { identifierType: 'NPI', identifierValue: '000111222', startDate: '2010-01-01', endDate: null }
    ]
  },
  {
     networkStatus:'ACTIVE',
    id: 'p-2002',
    active: false,
    birthDate: '1975-09-30',
    pracIndv: {
      gender: 'female',
      provNames: [
        { firstName: 'Sonal', middleName: 'R', lastName: 'Shah', suffix: '', useType: 'official' }
      ],
      provQualification: [
        {
          codeDesc: { code: 'MD', description: 'Doctor of Medicine' },
          deaActive: true,
          degreePrimaryInd: true,
          degreeActiveCode: 'ACTIVE',
          startDate: '2000-05-01',
          endDate: null
        }
      ]
    },
    pracIdentifier: [
      { identifierType: 'NPI', identifierValue: '111222333', startDate: '2005-01-01', endDate: null }
    ]
  }
];

// ---------------------
// Mock data - Facilities
// ---------------------
const MOCK_FACILITIES = [
  {
    providerKey: {
      addressId: 'ADDR-001',
      taxId: 'TAX-123',
      providerId: 'PROV-999'
    },
    sourceSystem: {
      providerSourceCode: 'SYS-A',
      memberSourceCode: 'MEM-A'
    },
    networkStatus: 'ACTIVE',
    practitionerRole: [
      {
        taxonomyCode: [
          {
            codeDesc: { code: '207R00000X', description: 'Internal Medicine' },
            startDate: '2020-01-01',
            endDate: null,
            primaryIndicator: true
          }
        ],
        provIdentifiers: [
          { identifierType: 'NPI', identifierValue: '999111222', startDate: '2010-01-01', endDate: null }
        ],
        organization: {
          id: 'ORG-123',
          active: true,
          orgName: 'City Hospital',
          orgType: { code: 'HOSP', description: 'Hospital' },
          orgIdentifier: [
            { identifierType: 'TIN', identifierValue: '123456789', startDate: '2000-01-01', endDate: null }
          ],
          ndbSpecialityData: [
            {
              codeDesc: { code: 'CAR', description: 'Cardiology' },
              startDate: '2015-01-01',
              endDate: null,
              primaryIndicator: true
            }
          ]
        },
        location: [
          {
            id: 'LOC-01',
            locationIdentifier: [
              { identifierType: 'LOC', identifierValue: 'LOC-01', startDate: '2015-01-01', endDate: null }
            ],
            distance: [],
            address: {
              acceptingNewPatients: true,
              addressPrimaryInd: true,
              addressId: 'ADDR-001',
              addressLine1: '123 Main St',
              addressLine2: '',
              city: 'Metropolis',
              county: 'Metro',
              state: 'CA',
              addressType: { code: 'HOME', description: 'Primary' },
              zipCode: '90001'
            },
            teleHealth: {
              teleHealthType: { code: 'VIDEO', description: 'Video Consultation' },
              teleHealthScheduleType: { code: 'REG', description: 'Regular' },
              teleHealthPatientType: { code: 'ALL', description: 'All Patients' },
              teleHealthActive: true,
              contractOrgCode: 'CONTRACT-001'
            },
            telecomType: [
              {
                telecomId: 'TEL-01',
                telecomUseType: 'work',
                telecomType: 'phone',
                telecomNbr: '123-456-7890',
                preferredRank: 1
              }
            ],
            hoursOfOperation: [
              { daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], openingTime: '09:00', closingTime: '17:00' }
            ]
          }
        ]
      }
    ],
    ndbFacilityServiceCode: {
      speciality: { code: 'NEUR', description: 'Neurology' },
      mhsaIndicator: false,
      specialSubTypeCode: 'SPEC-01'
    }
  }
];

// ---------------------
// Resolvers
// ---------------------
const resolvers = {
  Query: {
    searchPractitioner: () => MOCK_PRACTITIONERS.map(p => ({ practitioner: p })),
    searchFacility: () => MOCK_FACILITIES
  }
};

// ---------------------
// Start server
// ---------------------
const server = new ApolloServer({ typeDefs, resolvers });

(async () => {
  const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 }
  });
  console.log(`🚀 Mock GraphQL server ready at ${url}`);
})();
