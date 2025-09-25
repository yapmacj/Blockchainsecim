İlk olarak | npx hardhat run scripts/deploy.js --network sepolia | yaparak Kontrat adresimizi alıyoruz 
Sonrasında bu adresi SecimTest.js kodunda 10. satıra (const contractAddress = "0xKONTRAT ADRESİ";) olacak şekilde yazıyoruz 
Sonrasında | npx hardhat test test/SecimTest.js --network sepolia | yazarak sepolia test ağımızda istenilen testleri gerçekleştiriyoruz
Testin sonrasında frontendi kullanmak için yeni bir kontrat adresi alıp tekrardan eski kontrat adresi olan yerleri güncelliyoruz (blokzincirproje\secim-frontendd\src\utils içindeki constants.js klasörü) 
Sonrasında secim-frontendd dizininde npm start yaparak react projesini açıyoruz 
.env dosyaları da size emanet hocam :D
video linki
https://drive.google.com/file/d/1DRyVtyrs6BmUpL12hqX_XIdv-mct_vYQ/view?usp=sharing