import { test, before, after } from "node:test";
import assert from "node:assert";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc,
  runTransaction,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { readFileSync } from "node:fs";

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "greenshare-ae2-9da07",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });

  await testEnv.clearFirestore();

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "users", "worker1"), {
      role: "worker",
    });

    await setDoc(doc(db, "users", "worker2"), {
  role: "worker",
});

    await setDoc(doc(db, "users", "admin1"), {
      role: "admin",
    });

    await setDoc(doc(db, "equipment", "equipment1"), {
      name: "Test Lawn Mower",
      quantity: 2,
    });
    await setDoc(doc(db, "reservations", "adminTestReservation"), {
  userId: "worker1",
  equipmentId: "equipment1",
  equipmentName: "Test Lawn Mower",
  libraryId: "library1",
  date: "2027-02-01",
  quantity: 1,
  status: "Active",
});
await setDoc(doc(db, "availability", "equipment1_2027-02-02"), {
  equipmentId: "equipment1",
  date: "2027-02-02",
  reservedQuantity: 1,
});
  });
});

after(async () => {
  await testEnv.cleanup();
});

test("Unauthenticated users cannot read equipment", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertFails(
    getDoc(doc(db, "equipment", "equipment1"))
  );
});

test("Workers can read equipment", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    getDoc(doc(db, "equipment", "equipment1"))
  );
});

test("Workers cannot create equipment", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "equipment", "equipment2"), {
      name: "Another Mower",
      quantity: 1,
    })
  );
});

test("Admins can create equipment", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    setDoc(doc(db, "equipment", "equipment2"), {
      name: "Another Mower",
      quantity: 1,
    })
  );
});

test("Workers cannot create libraries", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "libraries", "library2"), {
      name: "Test Library",
      address: "10 High Street",
    })
  );
});

test("Admins can create libraries", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    setDoc(doc(db, "libraries", "library2"), {
      name: "Test Library",
      address: "10 High Street",
    })
  );
});

test("Workers can read their own profile", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    getDoc(doc(db, "users", "worker1"))
  );
});

test("Workers cannot read another user's profile", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    getDoc(doc(db, "users", "admin1"))
  );
});

test("Workers cannot change their role to admin", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "users", "worker1"), {
      role: "admin",
    })
  );
});
test("Workers can create valid reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const availabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-02"
      );

      const reservationRef = doc(
        db,
        "reservations",
        "reservation1"
      );

      transaction.update(availabilityRef, {
        reservedQuantity: 2,
        lastReservationId: "reservation1",
      });

      transaction.set(reservationRef, {
        userId: "worker1",
        equipmentId: "equipment1",
        equipmentName: "Test Lawn Mower",
        libraryId: "library1",
        date: "2027-02-02",
        quantity: 1,
        status: "Active",
      });
    })
  );
});

test("Admins cannot create reservations", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertFails(
    setDoc(doc(db, "reservations", "reservation2"), {
      userId: "admin1",
      equipmentId: "equipment1",
      equipmentName: "Test Lawn Mower",
      libraryId: "library1",
      date: "2027-02-01",
      quantity: 1,
      status: "Active",
    })
  );
});

test("Workers cannot create reservations with invalid dates", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "reservations", "reservation3"), {
      userId: "worker1",
      equipmentId: "equipment1",
      equipmentName: "Test Lawn Mower",
      libraryId: "library1",
      date: "2027-02-04",
      quantity: 1,
      status: "Active",
    })
  );
});

test("Workers cannot create reservations with zero quantity", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "reservations", "reservation4"), {
      userId: "worker1",
      equipmentId: "equipment1",
      equipmentName: "Test Lawn Mower",
      libraryId: "library1",
      date: "2027-02-01",
      quantity: 0,
      status: "Active",
    })
  );
});

test("Workers can read their own reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    getDoc(doc(db, "reservations", "reservation1"))
  );
});

test("Workers cannot read another worker's reservations", async () => {
  const db = testEnv.authenticatedContext("worker2").firestore();

  await assertFails(
    getDoc(doc(db, "reservations", "reservation1"))
  );
});

test("Admins can read other workers' reservations", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    getDoc(doc(db, "reservations", "reservation1"))
  );
});

test("Workers can cancel their own active reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    updateDoc(doc(db, "reservations", "reservation1"), {
      status: "Cancelled",
    })
  );
});

test("Admins can update reservation dates and quantities", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    updateDoc(doc(db, "reservations", "adminTestReservation"), {
      date: "2027-02-02",
      quantity: 2,
    })
  );
});

test("Workers cannot update another worker's reservation", async () => {
  const db = testEnv.authenticatedContext("worker2").firestore();

  await assertFails(
    updateDoc(doc(db, "reservations", "adminTestReservation"), {
      date: "2027-02-03",
      quantity: 2,
    })
  );
});

test("Workers cannot delete reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    deleteDoc(doc(db, "reservations", "adminTestReservation"))
  );
});

test("Admins can delete reservations", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    deleteDoc(doc(db, "reservations", "adminTestReservation"))
  );
});

test("Workers cannot create availability without a reservation", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "availability", "equipment1_2027-02-01"), {
      equipmentId: "equipment1",
      date: "2027-02-01",
      reservedQuantity: 1,
    })
  );
});

test("Workers cannot increase availability without a reservation", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    updateDoc(doc(db, "availability", "equipment1_2027-02-01"), {
      reservedQuantity: 2,
    })
  );
});

