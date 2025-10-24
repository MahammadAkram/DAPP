const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LandRegistry", function () {
  let landRegistry;
  let owner;
  let registrar;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, registrar, user1, user2] = await ethers.getSigners();

    const LandRegistry = await ethers.getContractFactory("LandRegistry");
    landRegistry = await LandRegistry.deploy();
    await landRegistry.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the deployer as owner and registrar", async function () {
      expect(await landRegistry.owner()).to.equal(owner.address);
      expect(await landRegistry.isRegistrar(owner.address)).to.be.true;
    });

    it("Should start with zero parcels", async function () {
      expect(await landRegistry.getTotalParcels()).to.equal(0);
    });
  });

  describe("Registrar Management", function () {
    it("Should allow owner to add registrar", async function () {
      await landRegistry.addRegistrar(registrar.address);
      expect(await landRegistry.isRegistrar(registrar.address)).to.be.true;
    });

    it("Should allow owner to remove registrar", async function () {
      await landRegistry.addRegistrar(registrar.address);
      await landRegistry.removeRegistrar(registrar.address);
      expect(await landRegistry.isRegistrar(registrar.address)).to.be.false;
    });

    it("Should not allow non-owner to add registrar", async function () {
      await expect(
        landRegistry.connect(user1).addRegistrar(registrar.address)
      ).to.be.reverted;
    });
  });

  describe("Parcel Registration", function () {
    it("Should allow registrar to register a parcel", async function () {
      const coordinates = JSON.stringify([{lat: 10.5, lon: 20.3}]);
      
      await expect(
        landRegistry.registerParcel(
          user1.address,
          "PARCEL-001",
          "123 Main St",
          coordinates,
          "QmHash123"
        )
      ).to.emit(landRegistry, "ParcelRegistered");

      expect(await landRegistry.getTotalParcels()).to.equal(1);
    });

    it("Should not allow non-registrar to register parcel", async function () {
      const coordinates = JSON.stringify([{lat: 10.5, lon: 20.3}]);
      
      await expect(
        landRegistry.connect(user1).registerParcel(
          user2.address,
          "PARCEL-001",
          "123 Main St",
          coordinates,
          "QmHash123"
        )
      ).to.be.revertedWith("Only registrar can perform this action");
    });

    it("Should not allow duplicate parcel IDs", async function () {
      const coordinates = JSON.stringify([{lat: 10.5, lon: 20.3}]);
      
      await landRegistry.registerParcel(
        user1.address,
        "PARCEL-001",
        "123 Main St",
        coordinates,
        "QmHash123"
      );

      await expect(
        landRegistry.registerParcel(
          user2.address,
          "PARCEL-001",
          "456 Oak Ave",
          coordinates,
          "QmHash456"
        )
      ).to.be.revertedWith("Parcel ID already exists");
    });
  });

  describe("Parcel Transfer", function () {
    beforeEach(async function () {
      const coordinates = JSON.stringify([{lat: 10.5, lon: 20.3}]);
      await landRegistry.registerParcel(
        user1.address,
        "PARCEL-001",
        "123 Main St",
        coordinates,
        "QmHash123"
      );
    });

    it("Should allow owner to transfer parcel", async function () {
      await expect(
        landRegistry.connect(user1).transferParcel(user2.address, 1)
      ).to.emit(landRegistry, "ParcelTransferred");

      expect(await landRegistry.ownerOf(1)).to.equal(user2.address);
    });

    it("Should not allow non-owner to transfer parcel", async function () {
      await expect(
        landRegistry.connect(user2).transferParcel(user2.address, 1)
      ).to.be.revertedWith("Not the owner");
    });
  });

  describe("Dispute Management", function () {
    beforeEach(async function () {
      const coordinates = JSON.stringify([{lat: 10.5, lon: 20.3}]);
      await landRegistry.registerParcel(
        user1.address,
        "PARCEL-001",
        "123 Main St",
        coordinates,
        "QmHash123"
      );
    });

    it("Should allow owner to flag dispute", async function () {
      await expect(
        landRegistry.connect(user1).flagDispute(1)
      ).to.emit(landRegistry, "DisputeFlagged");

      const parcel = await landRegistry.getParcelDetails(1);
      expect(parcel.underDispute).to.be.true;
    });

    it("Should prevent transfer when under dispute", async function () {
      await landRegistry.connect(user1).flagDispute(1);

      await expect(
        landRegistry.connect(user1).transferParcel(user2.address, 1)
      ).to.be.revertedWith("Parcel is under dispute");
    });

    it("Should allow registrar to resolve dispute", async function () {
      await landRegistry.connect(user1).flagDispute(1);
      
      await expect(
        landRegistry.resolveDispute(1)
      ).to.emit(landRegistry, "DisputeResolved");

      const parcel = await landRegistry.getParcelDetails(1);
      expect(parcel.underDispute).to.be.false;
    });
  });

  describe("Query Functions", function () {
    beforeEach(async function () {
      const coordinates1 = JSON.stringify([{lat: 10.5, lon: 20.3}]);
      const coordinates2 = JSON.stringify([{lat: 11.5, lon: 21.3}]);
      
      await landRegistry.registerParcel(
        user1.address,
        "PARCEL-001",
        "123 Main St",
        coordinates1,
        "QmHash123"
      );

      await landRegistry.registerParcel(
        user1.address,
        "PARCEL-002",
        "456 Oak Ave",
        coordinates2,
        "QmHash456"
      );
    });

    it("Should get parcel details", async function () {
      const parcel = await landRegistry.getParcelDetails(1);
      expect(parcel.parcelId).to.equal("PARCEL-001");
      expect(parcel.currentOwner).to.equal(user1.address);
    });

    it("Should get token ID by parcel ID", async function () {
      const tokenId = await landRegistry.getTokenIdByParcelId("PARCEL-001");
      expect(tokenId).to.equal(1);
    });

    it("Should get parcels by owner", async function () {
      const parcels = await landRegistry.getParcelsByOwner(user1.address);
      expect(parcels.length).to.equal(2);
      expect(parcels[0]).to.equal(1);
      expect(parcels[1]).to.equal(2);
    });

    it("Should get transfer history", async function () {
      const history = await landRegistry.getTransferHistory(1);
      expect(history.length).to.equal(1);
      expect(history[0].remarks).to.equal("Initial Registration");
    });
  });
});
