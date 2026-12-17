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

    // USERS
    await setDoc(doc(db, "users", "worker1"), { role: "worker" });
    await setDoc(doc(db, "users", "worker2"), { role: "worker" });
    await setDoc(doc(db, "users", "admin1"), { role: "admin" });
    
    // LIBRARIES
await setDoc(doc(db, "libraries", "library1"), {
  name: "Test Community Library",
  address: "10 High Street",
});

    // EQUIPMENT
    await setDoc(doc(db, "equipment", "equipment1"), {
      name: "Test Lawn Mower",
      quantity: 3,
    });

    await setDoc(doc(db, "equipment", "workerEditEquipment"), {
      name: "Worker Edit Test Equipment",
      quantity: 3,
    });

    // PUBLIC AVAILABILITY TESTS
test("Unauthenticated users can read availability", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertSucceeds(getDoc(doc(db, "availability", "availability1")));
});

    // RESERVATIONS
    await setDoc(doc(db, "reservations", "adminTestReservation"), {
      userId: "worker1",
      equipmentId: "equipment1",
      equipmentName: "Test Lawn Mower",
      libraryId: "library1",
      date: "2027-02-01",
      quantity: 1,
      status: "Active",
    });

    await setDoc(doc(db, "reservations", "workerEditReservation"), {
      userId: "worker1",
      equipmentId: "workerEditEquipment",
      equipmentName: "Worker Edit Test Equipment",
      libraryId: "library1",
      date: "2027-02-01",
      quantity: 1,
      status: "Active",
    });

    // AVAILABILITY
    await setDoc(doc(db, "availability", "workerEditEquipment_2027-02-01"), {
      equipmentId: "workerEditEquipment",
      date: "2027-02-01",
      reservedQuantity: 1,
    });

    await setDoc(doc(db, "availability", "workerEditEquipment_2027-02-02"), {
      equipmentId: "workerEditEquipment",
      date: "2027-02-02",
      reservedQuantity: 0,
    });

    await setDoc(doc(db, "availability", "equipment1_2027-02-01"), {
      equipmentId: "equipment1",
      date: "2027-02-01",
      reservedQuantity: 1,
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

// EQUIPMENT TESTS

test("Unauthenticated users can read equipment", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertSucceeds(getDoc(doc(db, "equipment", "equipment1")));
});

test("Workers can read equipment", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(getDoc(doc(db, "equipment", "equipment1")));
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

// LIBRARY TESTS

test("Unauthenticated users can read libraries", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertSucceeds(getDoc(doc(db, "libraries", "library1")));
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

// USER PROFILE TESTS

test("Workers can read their own profile", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(getDoc(doc(db, "users", "worker1")));
});

test("Workers cannot read another user's profile", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(getDoc(doc(db, "users", "admin1")));
});

test("Workers cannot change their role to admin", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "users", "worker1"), { role: "admin" })
  );
});

// RESERVATION CREATION TESTS

test("Workers can create valid reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const availabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-02"
      );

      const reservationRef = doc(db, "reservations", "reservation1");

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

// RESERVATION READING TESTS

test("Workers can read their own reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(getDoc(doc(db, "reservations", "reservation1")));
});

test("Workers cannot read another worker's reservations", async () => {
  const db = testEnv.authenticatedContext("worker2").firestore();

  await assertFails(getDoc(doc(db, "reservations", "reservation1")));
});

test("Admins can read other workers' reservations", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(getDoc(doc(db, "reservations", "reservation1")));
});

// CANCELLATION TEST

test("Workers can cancel their own active reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const reservationRef = doc(db, "reservations", "reservation1");

      const availabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-02"
      );

      const reservationSnapshot = await transaction.get(reservationRef);
      const availabilitySnapshot = await transaction.get(availabilityRef);

      const reservation = reservationSnapshot.data();
      const availability = availabilitySnapshot.data();

      transaction.update(availabilityRef, {
        reservedQuantity:
          availability.reservedQuantity - reservation.quantity,
        lastReservationId: "reservation1",
      });

      transaction.update(reservationRef, {
        status: "Cancelled",
      });
    })
  );
});

// ADMIN EDIT TEST

test("Admins can update reservation dates and quantities", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const reservationRef = doc(
        db,
        "reservations",
        "adminTestReservation"
      );

      const oldAvailabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-01"
      );

      const newAvailabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-02"
      );

      const reservationSnapshot = await transaction.get(reservationRef);
      const oldAvailabilitySnapshot = await transaction.get(oldAvailabilityRef);
      const newAvailabilitySnapshot = await transaction.get(newAvailabilityRef);

      const reservation = reservationSnapshot.data();
      const oldAvailability = oldAvailabilitySnapshot.data();
      const newAvailability = newAvailabilitySnapshot.data();

      transaction.update(oldAvailabilityRef, {
        reservedQuantity:
          oldAvailability.reservedQuantity - reservation.quantity,
        lastReservationId: "adminTestReservation",
      });

      transaction.update(newAvailabilityRef, {
        reservedQuantity: newAvailability.reservedQuantity + 2,
        lastReservationId: "adminTestReservation",
      });

      transaction.update(reservationRef, {
        date: "2027-02-02",
        quantity: 2,
      });
    })
  );
});

// WORKER PERMISSION TESTS

test("Workers cannot update another worker's reservation", async () => {
  const db = testEnv.authenticatedContext("worker2").firestore();

  await assertFails(
    updateDoc(doc(db, "reservations", "adminTestReservation"), {
      date: "2027-02-03",
      quantity: 2,
    })
  );
});

test("Workers can edit their own reservation on the same date", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const reservationRef = doc(
        db,
        "reservations",
        "workerEditReservation"
      );

      const availabilityRef = doc(
        db,
        "availability",
        "workerEditEquipment_2027-02-01"
      );

      const reservationSnapshot = await transaction.get(reservationRef);
      const availabilitySnapshot = await transaction.get(availabilityRef);

      const reservation = reservationSnapshot.data();
      const availability = availabilitySnapshot.data();

      transaction.update(availabilityRef, {
        reservedQuantity:
          availability.reservedQuantity - reservation.quantity + 2,
        lastReservationId: "workerEditReservation",
      });

      transaction.update(reservationRef, {
        quantity: 2,
      });
    })
  );
});

test("Workers can edit their own reservation to a different date", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const reservationRef = doc(
        db,
        "reservations",
        "workerEditReservation"
      );

      const oldAvailabilityRef = doc(
        db,
        "availability",
        "workerEditEquipment_2027-02-01"
      );

      const newAvailabilityRef = doc(
        db,
        "availability",
        "workerEditEquipment_2027-02-02"
      );

      const reservationSnapshot = await transaction.get(reservationRef);
      const oldAvailabilitySnapshot = await transaction.get(oldAvailabilityRef);
      const newAvailabilitySnapshot = await transaction.get(newAvailabilityRef);

      const reservation = reservationSnapshot.data();
      const oldAvailability = oldAvailabilitySnapshot.data();
      const newAvailability = newAvailabilitySnapshot.data();

      transaction.update(oldAvailabilityRef, {
        reservedQuantity:
          oldAvailability.reservedQuantity - reservation.quantity,
        lastReservationId: "workerEditReservation",
      });

      transaction.update(newAvailabilityRef, {
        reservedQuantity:
          newAvailability.reservedQuantity + reservation.quantity,
        lastReservationId: "workerEditReservation",
      });

      transaction.update(reservationRef, {
        date: "2027-02-02",
      });
    })
  );
});

test("Workers cannot delete reservations", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    deleteDoc(doc(db, "reservations", "adminTestReservation"))
  );
});

// ADMIN DELETE TEST

test("Admins can delete reservations", async () => {
  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const reservationRef = doc(
        db,
        "reservations",
        "adminTestReservation"
      );

      const availabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-02"
      );

      const reservationSnapshot = await transaction.get(reservationRef);
      const availabilitySnapshot = await transaction.get(availabilityRef);

      const reservation = reservationSnapshot.data();
      const availability = availabilitySnapshot.data();

      transaction.update(availabilityRef, {
        reservedQuantity:
          availability.reservedQuantity - reservation.quantity,
        lastReservationId: "adminTestReservation",
      });

      transaction.delete(reservationRef);
    })
  );
});

// AVAILABILITY SECURITY TESTS

test("Workers cannot create availability without a reservation", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "availability", "equipment1_2027-02-03"), {
      equipmentId: "equipment1",
      date: "2027-02-03",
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

test("Workers can create availability with a matching reservation", async () => {
  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertSucceeds(
    runTransaction(db, async (transaction) => {
      const reservationRef = doc(
        db,
        "reservations",
        "newAvailabilityReservation"
      );

      const availabilityRef = doc(
        db,
        "availability",
        "equipment1_2027-02-03"
      );

      transaction.set(reservationRef, {
        userId: "worker1",
        equipmentId: "equipment1",
        equipmentName: "Test Lawn Mower",
        libraryId: "library1",
        date: "2027-02-03",
        quantity: 1,
        status: "Active",
      });

      transaction.set(availabilityRef, {
        equipmentId: "equipment1",
        date: "2027-02-03",
        reservedQuantity: 1,
        lastReservationId: "newAvailabilityReservation",
      });
    })
  );
});

// ADDITIONAL SECURITY TESTS
// Prevent reservation changes without matching availability updates.

// 1. Workers cannot create reservations without updating availability.

test("Workers cannot create reservations without matching availability", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "equipment", "noAvailabilityCreate"), {
      name: "Test Equipment",
      quantity: 3,
    });
  });

  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    setDoc(doc(db, "reservations", "standaloneReservation"), {
      userId: "worker1",
      equipmentId: "noAvailabilityCreate",
      equipmentName: "Test Equipment",
      libraryId: "library1",
      date: "2027-02-03",
      quantity: 1,
      status: "Active",
    })
  );
});

// 2. Workers cannot edit reservations without updating availability.

test("Workers cannot edit reservations without matching availability", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "equipment", "noAvailabilityEdit"), {
      name: "Test Equipment",
      quantity: 3,
    });

    await setDoc(doc(db, "reservations", "standaloneEditReservation"), {
      userId: "worker1",
      equipmentId: "noAvailabilityEdit",
      equipmentName: "Test Equipment",
      libraryId: "library1",
      date: "2027-02-03",
      quantity: 1,
      status: "Active",
    });

    await setDoc(doc(db, "availability", "noAvailabilityEdit_2027-02-03"), {
      equipmentId: "noAvailabilityEdit",
      date: "2027-02-03",
      reservedQuantity: 1,
      lastReservationId: "standaloneEditReservation",
    });
  });

  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    updateDoc(doc(db, "reservations", "standaloneEditReservation"), {
      quantity: 2,
    })
  );
});

// 3. Workers cannot cancel reservations without updating availability.

test("Workers cannot cancel reservations without matching availability", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "equipment", "noAvailabilityCancel"), {
      name: "Test Equipment",
      quantity: 3,
    });

    await setDoc(doc(db, "reservations", "standaloneCancelReservation"), {
      userId: "worker1",
      equipmentId: "noAvailabilityCancel",
      equipmentName: "Test Equipment",
      libraryId: "library1",
      date: "2027-02-03",
      quantity: 1,
      status: "Active",
    });

    await setDoc(doc(db, "availability", "noAvailabilityCancel_2027-02-03"), {
      equipmentId: "noAvailabilityCancel",
      date: "2027-02-03",
      reservedQuantity: 1,
      lastReservationId: "standaloneCancelReservation",
    });
  });

  const db = testEnv.authenticatedContext("worker1").firestore();

  await assertFails(
    updateDoc(doc(db, "reservations", "standaloneCancelReservation"), {
      status: "Cancelled",
    })
  );
});

// 4. Admins cannot delete active reservations without releasing availability.

test("Admins cannot delete active reservations without matching availability", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "equipment", "noAvailabilityDelete"), {
      name: "Test Equipment",
      quantity: 3,
    });

    await setDoc(doc(db, "reservations", "standaloneDeleteReservation"), {
      userId: "worker1",
      equipmentId: "noAvailabilityDelete",
      equipmentName: "Test Equipment",
      libraryId: "library1",
      date: "2027-02-03",
      quantity: 1,
      status: "Active",
    });

    await setDoc(doc(db, "availability", "noAvailabilityDelete_2027-02-03"), {
      equipmentId: "noAvailabilityDelete",
      date: "2027-02-03",
      reservedQuantity: 1,
      lastReservationId: "standaloneDeleteReservation",
    });
  });

  const db = testEnv.authenticatedContext("admin1").firestore();

  await assertFails(
    deleteDoc(doc(db, "reservations", "standaloneDeleteReservation"))
  );
});