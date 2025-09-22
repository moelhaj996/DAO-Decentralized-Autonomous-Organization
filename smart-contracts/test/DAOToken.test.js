const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DAOToken", function () {
    let token;
    let owner, minter, user1, user2;

    beforeEach(async function () {
        [owner, minter, user1, user2] = await ethers.getSigners();

        const DAOToken = await ethers.getContractFactory("DAOToken");
        token = await DAOToken.deploy();
        await token.deployed();
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await token.owner()).to.equal(owner.address);
        });

        it("Should mint initial supply to owner", async function () {
            const initialSupply = ethers.utils.parseEther("100000");
            expect(await token.balanceOf(owner.address)).to.equal(initialSupply);
        });

        it("Should have correct name and symbol", async function () {
            expect(await token.name()).to.equal("DAO Governance Token");
            expect(await token.symbol()).to.equal("DAOG");
        });
    });

    describe("Minting", function () {
        it("Should allow owner to mint tokens", async function () {
            const mintAmount = ethers.utils.parseEther("1000");
            await token.mint(user1.address, mintAmount);

            expect(await token.balanceOf(user1.address)).to.equal(mintAmount);
        });

        it("Should allow authorized minters to mint", async function () {
            await token.addMinter(minter.address);

            const mintAmount = ethers.utils.parseEther("1000");
            await token.connect(minter).mint(user1.address, mintAmount);

            expect(await token.balanceOf(user1.address)).to.equal(mintAmount);
        });

        it("Should not allow non-minters to mint", async function () {
            const mintAmount = ethers.utils.parseEther("1000");

            await expect(
                token.connect(user1).mint(user2.address, mintAmount)
            ).to.be.revertedWith("Not authorized to mint");
        });

        it("Should not exceed maximum supply", async function () {
            const maxSupply = ethers.utils.parseEther("1000000");
            const currentSupply = await token.totalSupply();
            const excessAmount = maxSupply.sub(currentSupply).add(1);

            await expect(
                token.mint(user1.address, excessAmount)
            ).to.be.revertedWith("Exceeds maximum supply");
        });
    });

    describe("Voting Power", function () {
        it("Should delegate voting power", async function () {
            const amount = ethers.utils.parseEther("1000");
            await token.mint(user1.address, amount);

            await token.connect(user1).delegate(user1.address);

            expect(await token.getVotes(user1.address)).to.equal(amount);
        });

        it("Should transfer voting power when tokens are transferred", async function () {
            const amount = ethers.utils.parseEther("1000");
            await token.mint(user1.address, amount);
            await token.connect(user1).delegate(user1.address);

            const transferAmount = ethers.utils.parseEther("500");
            await token.connect(user1).transfer(user2.address, transferAmount);

            expect(await token.getVotes(user1.address)).to.equal(
                amount.sub(transferAmount)
            );
        });
    });
});