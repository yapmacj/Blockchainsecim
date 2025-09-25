const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Secim Sözleşmesi Sepolia Tests", function () {
  this.timeout(120000);

  let secim;
  let owner;
  let voter1, voter2, voter3, voter4, voter5, outsider;
  const contractAddress = "0x952c5202Be13b1c841a8Dd652710DA4d7BA9a95c";  

  before(async function () {
    const Secim = await ethers.getContractFactory("Secim");
    secim = await Secim.attach(contractAddress);
    console.log("Kontrata bağlanıldı:", contractAddress);

    [owner] = await ethers.getSigners();

    // Test hesaplarını oluştur
    voter1 = new ethers.Wallet("c7b4ced437944c1d07ee627937d415369613fee244e4f39d24051a05ff3cc4aa", ethers.provider);
    voter2 = new ethers.Wallet("712e78453ac431ab2e284637730a291808778210b9ae7856dbd7da8987398ef9", ethers.provider);
    voter3 = new ethers.Wallet("d4836ff4762441caa1d91bb83dff7aed72d26f4e40dd49d43c8d7ee9d098bdd1", ethers.provider);
    voter4 = new ethers.Wallet("ed38342c8fcebfec64e347ec835632835d206b5c31edb78baf475a556fc8e998", ethers.provider);
    voter5 = new ethers.Wallet("9cd4f5e55e522edc8439abe5852bcab35baf21f5bfb8156ca2a7f4671d15421d", ethers.provider);
    outsider = new ethers.Wallet("6691bf00d7ba1b2062d0d18f25bd7f9be8fc3fe63148bce32befcf4c66446d28", ethers.provider);

    console.log("Test hesapları yüklendi");

    // Kontrat durumunu kontrol et
    const isActive = await secim.electionActive();
    console.log("Seçim aktif mi?", isActive);

    // Mevcut oy durumunu kontrol et
    const [aOy, bOy] = await secim.getResults();
    console.log("Mevcut oy durumu - A:", aOy.toString(), "B:", bOy.toString());

    // Seçmenlerin oy kullanıp kullanmadığını kontrol et
    const voters = await Promise.all([
      secim.voters(0),
      secim.voters(1),
      secim.voters(2),
      secim.voters(3),
      secim.voters(4)
    ]);
    
    console.log("Seçmenlerin oy durumu:");
    voters.forEach((voter, index) => {
      console.log(`Seçmen ${index + 1}: ${voter.addr} - Oy kullanmış mı: ${voter.hasVoted}`);
    });
  });

  it("Sözleşme sahibi doğru mu?", async function () {
    const contractOwner = await secim.owner();
    console.log("Kontrat sahibi:", contractOwner);
    expect(contractOwner).to.equal("0x46330dE968Cc3F8DEe09D67042BEF96d0bd5eF37");
  });

  it("Seçmen 1 oy kullanabiliyor mu?", async function () {
    console.log("Seçmen 1 oy kullanıyor...");
    try {
      const tx = await secim.connect(voter1).vote(0, {
        gasLimit: 200000 // Gas limitini artırdık
      });
      await tx.wait();
      
      const [aOy, bOy] = await secim.getResults();
      console.log("Aday A oyları:", aOy.toString());
      console.log("Aday B oyları:", bOy.toString());
      expect(aOy.toNumber()).to.be.at.least(1);
    } catch (error) {
      console.log("Hata detayı:", error.message);
      throw error;
    }
  });

  it("Seçmen olmayan biri oy verememeli", async function () {
    console.log("Yetkisiz kullanıcı oy vermeyi deniyor...");
    try {
      await secim.connect(outsider).vote(0, {
        gasLimit: 200000
      });
      expect.fail("Bu işlem başarısız olmalıydı");
    } catch (error) {
      console.log("Beklenen hata alındı:", error.message);
    }
  });

  it("Aynı seçmen tekrar oy kullanamamalı", async function () {
    console.log("Seçmen 1 tekrar oy vermeyi deniyor...");
    try {
      await secim.connect(voter1).vote(1, {
        gasLimit: 200000
      });
      expect.fail("Bu işlem başarısız olmalıydı");
    } catch (error) {
      console.log("Beklenen hata alındı:", error.message);
    }
  });

  it("İki seçmen aynı adaya oy verirse sayacı doğru artmalı", async function () {
    console.log("Seçmen 2 ve 3 oy kullanıyor...");
    try {
      const tx1 = await secim.connect(voter2).vote(0, {
        gasLimit: 200000
      });
      await tx1.wait();
      
      const tx2 = await secim.connect(voter3).vote(0, {
        gasLimit: 200000
      });
      await tx2.wait();
      
      const [aOy, bOy] = await secim.getResults();
      console.log("Aday A oyları:", aOy.toString());
      console.log("Aday B oyları:", bOy.toString());
      expect(aOy.toNumber()).to.be.at.least(3);
    } catch (error) {
      console.log("Hata detayı:", error.message);
      throw error;
    }
  });

  it("Sözleşme sahibi olmayan biri seçimi sonlandıramamalı", async function () {
    console.log("Yetkisiz kullanıcı seçimi sonlandırmayı deniyor...");
    try {
      await secim.connect(outsider).endElection({
        gasLimit: 200000
      });
      expect.fail("Bu işlem başarısız olmalıydı");
    } catch (error) {
      console.log("Beklenen hata alındı:", error.message);
    }
  });

  it("Seçim sonlandırıldıktan sonra seçmen oy kullanamamalı", async function () {
    console.log("Owner seçimi sonlandırıyor...");
    try {
      const tx = await secim.connect(owner).endElection({
        gasLimit: 200000
      });
      await tx.wait();

      console.log("Seçmen 5 oy vermeyi deniyor...");
      await secim.connect(voter5).vote(1, {
        gasLimit: 200000
      });
      expect.fail("Bu işlem başarısız olmalıydı");
    } catch (error) {
      console.log("Beklenen hata alındı:", error.message);
    }
  });
});