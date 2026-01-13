const expect = require('expect.js');
const { AesId } = require('../');

describe('#userid', () => {
	const content = 'test content';
	const aseKey = 'test 123';
	const withUseridSidAes = new AesId([{
		aes: aseKey,
		version: 0,
		userid: true,
	}]);

	const noUseridSidAes = new AesId([{
		aes: aseKey,
		version: 0,
		userid: false,
	}]);

	// it('#encrypt error', () => {
	// 	expect(() => {
	// 		withUseridSidAes.encrypt(content);
	// 	})
	// 	.to.throwError('USERID MISS');
	// });

	describe('#userid params types', () => {
		it('#string', () => {
			const sid = withUseridSidAes.encrypt(content, 'userid123');
			expect(withUseridSidAes.decrypt(sid, 'userid123')).to.be(content);
		});

		it('#number', () => {
			const sid = withUseridSidAes.encrypt(content, 1234);
			expect(withUseridSidAes.decrypt(sid, 1234)).to.be(content);
		});

		it('#buffer', () => {
			const useridBuf = Buffer.from('userid');
			const sid = withUseridSidAes.encrypt(content, useridBuf);
			expect(withUseridSidAes.decrypt(sid, useridBuf)).to.be(content);
		});
	});

	describe('#cross-analysis data', () => {
		it('#withUseridSidAes => noUseridSidAes', () => {
			expect(() => {
				withUseridSidAes.decrypt(noUseridSidAes.encrypt(content));
			})
			.to.throwError(function(err) {
				expect(err.message).to.be('USERID MISS');
			});
		});

		it('#noUseridSidAes => withUseridSidAes', () => {
			expect(() => {
				noUseridSidAes.decrypt(withUseridSidAes.encrypt(content, 'userid123'));
			})
			.to.throwError(function(err) {
				expect(err.message).to.be('INVALD USERID FLAG');
			});
		});
	});

	describe('#with userid encrypt', () => {
		const sid = withUseridSidAes.encrypt(content, 'userid123');

		it('#no userid', () => {
			expect(() => {
				withUseridSidAes.decrypt(sid);
			})
			.to.throwError('USERID MISS');
		});

		it('#userid not same', () => {
			expect(() => {
				withUseridSidAes.decrypt(sid, 'userid456');
			})
			.to.throwError(/bad decrypt/);
		});
	});

	describe('#userid edge cases', () => {
		it('#userid as 0', () => {
			const sid = withUseridSidAes.encrypt(content, 0);
			expect(withUseridSidAes.decrypt(sid, 0)).to.be(content);
		});

		it('#userid as empty string', () => {
			const sid = withUseridSidAes.encrypt(content, '');
			expect(withUseridSidAes.decrypt(sid, '')).to.be(content);
		});

		it('#userid as negative number', () => {
			const sid = withUseridSidAes.encrypt(content, -123);
			expect(withUseridSidAes.decrypt(sid, -123)).to.be(content);
		});

		it('#userid as large number', () => {
			const largeNum = 9007199254740991; // Number.MAX_SAFE_INTEGER
			const sid = withUseridSidAes.encrypt(content, largeNum);
			expect(withUseridSidAes.decrypt(sid, largeNum)).to.be(content);
		});

		it('#userid as special characters', () => {
			const specialUserid = '😀!@#$%^&*()中文';
			const sid = withUseridSidAes.encrypt(content, specialUserid);
			expect(withUseridSidAes.decrypt(sid, specialUserid)).to.be(content);
		});
	});

	describe('#userid with extended emoji', () => {
		it('#basic emoji userid', () => {
			const emojiUserid = '😀😃😄😁😆😅🤣😂';
			const sid = withUseridSidAes.encrypt(content, emojiUserid);
			expect(withUseridSidAes.decrypt(sid, emojiUserid)).to.be(content);
		});

		it('#gesture emoji userid', () => {
			const gestureUserid = '👋👍👎✌️🤞🤟🙏';
			const sid = withUseridSidAes.encrypt(content, gestureUserid);
			expect(withUseridSidAes.decrypt(sid, gestureUserid)).to.be(content);
		});

		it('#animal emoji userid', () => {
			const animalUserid = '🐶🐱🐭🐹🐰🦊🐻🐼';
			const sid = withUseridSidAes.encrypt(content, animalUserid);
			expect(withUseridSidAes.decrypt(sid, animalUserid)).to.be(content);
		});

		it('#flag emoji userid', () => {
			const flagUserid = '🇨🇳🇺🇸🇬🇧🇯🇵🇰🇷';
			const sid = withUseridSidAes.encrypt(content, flagUserid);
			expect(withUseridSidAes.decrypt(sid, flagUserid)).to.be(content);
		});

		it('#skin tone emoji userid', () => {
			const skinToneUserid = '👋🏻👋🏼👋🏽👋🏾👋🏿';
			const sid = withUseridSidAes.encrypt(content, skinToneUserid);
			expect(withUseridSidAes.decrypt(sid, skinToneUserid)).to.be(content);
		});

		it('#zwj emoji userid', () => {
			const zwjUserid = '👨‍👩‍👧‍👦👨‍💻👩‍🔬';
			const sid = withUseridSidAes.encrypt(content, zwjUserid);
			expect(withUseridSidAes.decrypt(sid, zwjUserid)).to.be(content);
		});

		it('#symbol emoji userid', () => {
			const symbolUserid = '❤️🧡💛💚💙💜🖤🤍';
			const sid = withUseridSidAes.encrypt(content, symbolUserid);
			expect(withUseridSidAes.decrypt(sid, symbolUserid)).to.be(content);
		});

		it('#mixed emoji userid', () => {
			const mixedUserid = '🎉🎊🎈🎁🎀🎂🍰🧁';
			const sid = withUseridSidAes.encrypt(content, mixedUserid);
			expect(withUseridSidAes.decrypt(sid, mixedUserid)).to.be(content);
		});
	});

	describe('#userid with extended chinese', () => {
		it('#simplified chinese userid', () => {
			const chineseUserid = '张三李四王五赵六';
			const sid = withUseridSidAes.encrypt(content, chineseUserid);
			expect(withUseridSidAes.decrypt(sid, chineseUserid)).to.be(content);
		});

		it('#traditional chinese userid', () => {
			const traditionalUserid = '張三李四王五趙六';
			const sid = withUseridSidAes.encrypt(content, traditionalUserid);
			expect(withUseridSidAes.decrypt(sid, traditionalUserid)).to.be(content);
		});

		it('#rare chinese characters userid', () => {
			const rareUserid = '龘靐齉爨麤';
			const sid = withUseridSidAes.encrypt(content, rareUserid);
			expect(withUseridSidAes.decrypt(sid, rareUserid)).to.be(content);
		});

		it('#chinese with punctuation userid', () => {
			const punctuationUserid = '用户，编号：12345。';
			const sid = withUseridSidAes.encrypt(content, punctuationUserid);
			expect(withUseridSidAes.decrypt(sid, punctuationUserid)).to.be(content);
		});

		it('#chinese numbers userid', () => {
			const numberUserid = '一二三四五六七八九十';
			const sid = withUseridSidAes.encrypt(content, numberUserid);
			expect(withUseridSidAes.decrypt(sid, numberUserid)).to.be(content);
		});

		it('#long chinese userid', () => {
			const longUserid = '这是一个非常长的中文用户标识符，用于测试系统对长字符串的处理能力，包含各种常用汉字和标点符号。';
			const sid = withUseridSidAes.encrypt(content, longUserid);
			expect(withUseridSidAes.decrypt(sid, longUserid)).to.be(content);
		});

		it('#japanese userid', () => {
			const japaneseUserid = 'ユーザー名：田中太郎';
			const sid = withUseridSidAes.encrypt(content, japaneseUserid);
			expect(withUseridSidAes.decrypt(sid, japaneseUserid)).to.be(content);
		});

		it('#korean userid', () => {
			const koreanUserid = '사용자이름：김철수';
			const sid = withUseridSidAes.encrypt(content, koreanUserid);
			expect(withUseridSidAes.decrypt(sid, koreanUserid)).to.be(content);
		});

		it('#thai userid', () => {
			const thaiUserid = 'ผู้ใช้：สมชาย';
			const sid = withUseridSidAes.encrypt(content, thaiUserid);
			expect(withUseridSidAes.decrypt(sid, thaiUserid)).to.be(content);
		});

		it('#arabic userid', () => {
			const arabicUserid = 'المستخدم：محمد';
			const sid = withUseridSidAes.encrypt(content, arabicUserid);
			expect(withUseridSidAes.decrypt(sid, arabicUserid)).to.be(content);
		});
	});

	describe('#userid with mixed content', () => {
		it('#chinese and emoji mixed userid', () => {
			const mixedUserid = '用户😀编号👤12345';
			const sid = withUseridSidAes.encrypt(content, mixedUserid);
			expect(withUseridSidAes.decrypt(sid, mixedUserid)).to.be(content);
		});

		it('#multilingual mixed userid', () => {
			const multilingualUserid = 'User用户ユーザー사용자😀';
			const sid = withUseridSidAes.encrypt(content, multilingualUserid);
			expect(withUseridSidAes.decrypt(sid, multilingualUserid)).to.be(content);
		});

		it('#email-like userid with chinese', () => {
			const emailUserid = '张三zhangsan@测试.中国';
			const sid = withUseridSidAes.encrypt(content, emailUserid);
			expect(withUseridSidAes.decrypt(sid, emailUserid)).to.be(content);
		});

		it('#complex mixed userid', () => {
			const complexUserid = '🎉VIP用户👑Level⭐⭐⭐⭐⭐ID：888888💎';
			const sid = withUseridSidAes.encrypt(content, complexUserid);
			expect(withUseridSidAes.decrypt(sid, complexUserid)).to.be(content);
		});

		it('#userid with special unicode', () => {
			const unicodeUserid = 'user\u200Bid\u200C测试\u200D😀';
			const sid = withUseridSidAes.encrypt(content, unicodeUserid);
			expect(withUseridSidAes.decrypt(sid, unicodeUserid)).to.be(content);
		});

		it('#userid with math symbols', () => {
			const mathUserid = 'user∑∫∂∇√∞≈≠';
			const sid = withUseridSidAes.encrypt(content, mathUserid);
			expect(withUseridSidAes.decrypt(sid, mathUserid)).to.be(content);
		});

		it('#userid with currency symbols', () => {
			const currencyUserid = 'balance¥€£$₹';
			const sid = withUseridSidAes.encrypt(content, currencyUserid);
			expect(withUseridSidAes.decrypt(sid, currencyUserid)).to.be(content);
		});
	});

	describe('#userid and content both with special chars', () => {
		it('#both emoji', () => {
			const emojiContent = '😀😃😄😁😆';
			const emojiUserid = '👋👍👎✌️🤞';
			const sid = withUseridSidAes.encrypt(emojiContent, emojiUserid);
			expect(withUseridSidAes.decrypt(sid, emojiUserid)).to.be(emojiContent);
		});

		it('#both chinese', () => {
			const chineseContent = '这是加密的中文内容';
			const chineseUserid = '中文用户标识';
			const sid = withUseridSidAes.encrypt(chineseContent, chineseUserid);
			expect(withUseridSidAes.decrypt(sid, chineseUserid)).to.be(chineseContent);
		});

		it('#both mixed', () => {
			const mixedContent = 'Hello世界🌍2024年🎉';
			const mixedUserid = 'User用户😀ID：12345';
			const sid = withUseridSidAes.encrypt(mixedContent, mixedUserid);
			expect(withUseridSidAes.decrypt(sid, mixedUserid)).to.be(mixedContent);
		});

		it('#complex scenario', () => {
			const complexContent = '订单号：ORD-2024-001，金额：¥9999.99💰，状态：已支付✅';
			const complexUserid = '👤VIP用户🌟张三zhangsan😊ID：888';
			const sid = withUseridSidAes.encrypt(complexContent, complexUserid);
			expect(withUseridSidAes.decrypt(sid, complexUserid)).to.be(complexContent);
		});
	});

	describe('#decryptToBuffer with userid', () => {
		it('#basic usage', () => {
			const sid = withUseridSidAes.encrypt(content, 'userid123');
			const buf = withUseridSidAes.decryptToBuffer(sid, 'userid123');
			expect(buf).to.be.an(Buffer);
			expect(buf.toString()).to.be(content);
		});

		it('#buffer data with userid', () => {
			const bufData = Buffer.from([0x01, 0x02, 0x03, 0xFF]);
			const sid = withUseridSidAes.encrypt(bufData, 'userid123');
			const result = withUseridSidAes.decryptToBuffer(sid, 'userid123');
			expect(result).to.eql(bufData);
		});

		it('#missing userid', () => {
			const sid = withUseridSidAes.encrypt(content, 'userid123');
			expect(() => {
				withUseridSidAes.decryptToBuffer(sid);
			}).to.throwError('USERID MISS');
		});
	});

	describe('#createDecipherFromSid with userid', () => {
		it('#basic usage', () => {
			const sid = withUseridSidAes.encrypt(content, 'userid123');
			const decipher = withUseridSidAes.createDecipherFromSid(sid, 'userid123');

			const sidBuffer = Buffer.from(sid, 'base64');
			const encryptedData = sidBuffer.slice(19);
			const decrypted = decipher.update(encryptedData) + decipher.final('utf8');
			expect(decrypted).to.be(content);
		});

		it('#wrong userid', () => {
			const sid = withUseridSidAes.encrypt(content, 'userid123');
			const decipher = withUseridSidAes.createDecipherFromSid(sid, 'wronguserid');

			const sidBuffer = Buffer.from(sid, 'base64');
			const encryptedData = sidBuffer.slice(19);
			expect(() => {
				decipher.update(encryptedData);
				decipher.final('utf8');
			}).to.throwError();
		});
	});

	describe('#createCipherFromSid with userid', () => {
		it('#basic usage', () => {
			const originalSid = withUseridSidAes.encrypt(content, 'userid123');
			const cipher = withUseridSidAes.createCipherFromSid(originalSid, 'userid123');

			const buf = Buffer.from(content);
			const encrypted = Buffer.concat([cipher.update(buf), cipher.final()]);

			const decipher = withUseridSidAes.createDecipherFromSid(originalSid, 'userid123');
			const decrypted = decipher.update(encrypted) + decipher.final('utf8');
			expect(decrypted).to.be(content);
		});
	});

	describe('#userid type coercion', () => {
		it('#number to string coercion', () => {
			const sid = withUseridSidAes.encrypt(content, 123);
			// 数字123和字符串'123'应该产生相同的结果
			expect(withUseridSidAes.decrypt(sid, '123')).to.be(content);
		});

		it('#boolean to string', () => {
			const sid = withUseridSidAes.encrypt(content, true);
			expect(withUseridSidAes.decrypt(sid, 'true')).to.be(content);
		});
	});

	describe('#multi-version with userid', () => {
		const multiVerAes = new AesId([
			{ version: 0, aes: 'key1', userid: false },
			{ version: 1, aes: 'key2', userid: true },
		]);

		it('#encrypt with latest version', () => {
			const sid = multiVerAes.encrypt(content, 'userid123');
			expect(multiVerAes.getDecryptAesVersion(sid)).to.be(1);
			expect(multiVerAes.decrypt(sid, 'userid123')).to.be(content);
		});

		it('#decrypt old version without userid', () => {
			const oldAes = new AesId([{ version: 0, aes: 'key1', userid: false }]);
			const oldSid = oldAes.encrypt(content);

			expect(multiVerAes.decrypt(oldSid)).to.be(content);
		});
	});
});
