const expect = require('expect.js');
const { AesId } = require('../');

describe('#getInfoFromSid', () => {
	describe('#getDecryptAesIV', () => {
		const sidAes = new AesId('test123');

		it('#get IV from string sid', () => {
			const sid = sidAes.encrypt('test');
			const iv = sidAes.getDecryptAesIV(sid);
			expect(iv).to.be.an(Buffer);
			expect(iv.length).to.be(16);
		});

		it('#get IV from buffer sid', () => {
			const sid = sidAes.encrypt('test');
			const sidBuffer = Buffer.from(sid, 'base64');
			const iv = sidAes.getDecryptAesIV(sidBuffer);
			expect(iv).to.be.an(Buffer);
			expect(iv.length).to.be(16);
		});

		it('#IV is random', () => {
			const sid1 = sidAes.encrypt('test');
			const sid2 = sidAes.encrypt('test');
			const iv1 = sidAes.getDecryptAesIV(sid1);
			const iv2 = sidAes.getDecryptAesIV(sid2);
			expect(iv1.equals(iv2)).to.be(false);
		});
	});

	describe('#getDecryptAesVersion edge cases', () => {
		const sidAes = new AesId([{ version: 255, aes: 'test123' }]);

		it('#max version number', () => {
			const sid = sidAes.encrypt('test');
			expect(sidAes.getDecryptAesVersion(sid)).to.be(255);
		});

		it('#buffer sid', () => {
			const sid = sidAes.encrypt('test');
			const sidBuffer = Buffer.from(sid, 'base64');
			expect(sidAes.getDecryptAesVersion(sidBuffer)).to.be(255);
		});
	});
});
