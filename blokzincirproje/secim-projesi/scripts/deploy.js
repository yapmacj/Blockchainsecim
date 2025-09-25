async function main() {
  try {
    const [deployer] = await ethers.getSigners();
    
    console.log("Kontratı deploy eden adres:", deployer.address);

    // Hesap bakiyesini kontrol et
    const balance = await deployer.getBalance();
    console.log("Hesap bakiyesi:", ethers.utils.formatEther(balance));

    // 5 test adresi
    const voterAddresses = [
        "0x6474d026e35f357ee12d4a8a8a6Bd9d1a1A0dEd6",
        "0x7276F7CF6F59088a20f2cB9DbFF8ea30d290b251",
        "0x9d145b3A2980EaB00Ec9411aA9D0a8B77a1B0760",
        "0x287fB71C7BAca95874f596084Dc33354E7B4cB3c",
        "0x1b64559436147a919B5714433717b5b02CeC932F"
    ];

    console.log("Oy kullanacak adresler:", voterAddresses);

    console.log("Kontrat fabrikası oluşturuluyor...");
    const Secim = await ethers.getContractFactory("Secim");
    
    console.log("Kontrat deploy ediliyor...");
    const secim = await Secim.deploy(voterAddresses);
    
    console.log("Deploy işlemi tamamlanıyor...");
    console.log("Transaction hash:", secim.deployTransaction.hash);
    
    await secim.deployed();

    console.log("Secim kontratı başarıyla deploy edildi!");
    console.log("Kontrat adresi:", secim.address);
  } catch (error) {
    console.error("Bir hata oluştu:");
    console.error(error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
      console.error("Ana fonksiyonda hata:");
      console.error(error);
      process.exit(1);
  });