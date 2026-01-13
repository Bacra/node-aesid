const expect = require('expect.js');
const { AesId } = require('../');

describe('#createXFromSid', () => {
	describe('#createDecipherFromSid', () => {
		const sidAes = new AesId('test123');

		it('#basic usage', () => {
			const content = 'test content';
			const sid = sidAes.encrypt(content);
			const decipher = sidAes.createDecipherFromSid(sid);

			const sidBuffer = Buffer.from(sid, 'base64');
			const encryptedData = sidBuffer.slice(19); // skip header + IV
			const decrypted = decipher.update(encryptedData) + decipher.final('utf8');
			expect(decrypted).to.be(content);
		});

		it('#invalid sid', () => {
			expect(() => {
				sidAes.createDecipherFromSid('invalid');
			}).to.throwError();
		});
	});

	describe('#createCipherFromSid', () => {
		const sidAes = new AesId('test123');

		it('#basic usage', () => {
			const content = 'test content';
			const originalSid = sidAes.encrypt(content);
			const cipher = sidAes.createCipherFromSid(originalSid);

			const buf = Buffer.from(content);
			const encrypted = Buffer.concat([cipher.update(buf), cipher.final()]);

			// 使用相同的sid创建decipher来验证
			const decipher = sidAes.createDecipherFromSid(originalSid);
			const decrypted = decipher.update(encrypted) + decipher.final('utf8');
			expect(decrypted).to.be(content);
		});

		it('#invalid sid', () => {
			expect(() => {
				sidAes.createCipherFromSid('invalid');
			}).to.throwError();
		});
	});
});
