// These medications and directions are fictional UI examples.
export const samplePrescriptions = [
  {
    id: "RX-1001", visitId: 1,
    medications: [
      { id: "a", name: "Sample medication A", form: "Example tablet", dose: "1 tablet", frequency: "Once daily", duration: "7 days", instructions: "Sample instruction for this medication." },
      { id: "b", name: "Sample medication B", form: "Example liquid", dose: "5 mL", frequency: "Twice daily", duration: "5 days", instructions: "Sample instruction for this medication." },
    ],
    instructions: "Example instructions recorded with this sample prescription.",
  },
  {
    id: "RX-1002", visitId: 2,
    medications: [
      { id: "c", name: "Sample medication C", form: "Example cream", dose: "Example amount", frequency: "Once daily", duration: "7 days", instructions: "Sample instruction for this medication." },
    ],
    instructions: "Example notes from the consultation, shown for the prescription preview.",
  },
];
