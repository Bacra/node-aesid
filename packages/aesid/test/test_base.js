const expect = require('expect.js');
const { AesId } = require('../');
const debug = require('debug')('aesid:test_base');

describe('#base', () => {
	describe('#base', () => {
		const sidAes1 = new AesId('test 123');
		const sidAes2 = new AesId(Buffer.from('test 123'));

		const content = 'test content';
		const sid = sidAes1.encrypt(content);
		const sid2 = sidAes1.encrypt(content);
		debug('sid: %s, sid2: %s', sid, sid2);
		expect(sid2).not.to.be(sid);

		expect(sidAes1.decrypt(sid)).to.be(content);
		// 跨业务，同sidkey
		expect(sidAes2.decrypt(sid)).to.be(content);

		// buffer
		const resultBuf = sidAes2.decryptToBuffer(sid);
		expect(resultBuf).to.be.an(Buffer);
		expect(resultBuf.toString()).to.be(content);
		expect(resultBuf.toString('base64')).to.be('dGVzdCBjb250ZW50');
	});

	it('#params', () => {
		expect(() => {
			new AesId();
		})
		.to.throwError(err => {
			expect(err.message).to.be('AES KEY MISS');
		});

		expect(() => {
			new AesId([]);
		})
		.to.throwError(err => {
			expect(err.message).to.be('AES KEY MISS');
		});

		expect(() => {
			new AesId([
				{ version: 'a', aes: '234235' }
			]);
		})
		.to.throwError(err => {
			expect(err.message).to.be('AES KEY MISS');
		});

		expect(() => {
			new AesId([
				{ version: 1, aes: '234235' },
				{ version: 1, aes: '23443' }
			]);
		})
		.to.throwError(err => {
			expect(err.message).to.be('AES VERSION IS REPEAT,1');
		});
	});

	it('#params boundary', () => {
		// 负数版本号应该在构造函数中抛出错误
		expect(() => {
			new AesId([{ version: -1, aes: 'test123' }]);
		}).to.throwError(/AES VERSION OUT OF RANGE/);

		// 超出255的版本号也应该抛出错误
		expect(() => {
			new AesId([{ version: 256, aes: 'test123' }]);
		}).to.throwError(/AES VERSION OUT OF RANGE/);

		// 小数版本号会被转换为整数
		const sidAesFloat = new AesId([{ version: 1.5, aes: 'test123' }]);
		const content = 'test';
		const sid2 = sidAesFloat.encrypt(content);
		expect(sidAesFloat.getDecryptAesVersion(sid2)).to.be(1);

		// null/undefined 作为数组元素会被忽略
		const sidAesWithNull = new AesId([
			null,
			{ version: 0, aes: 'test123' },
			undefined
		]);
		const sid3 = sidAesWithNull.encrypt(content);
		expect(sidAesWithNull.decrypt(sid3)).to.be(content);
	});

	it('#aes key length', () => {
		// aes key 长度不足32字节会被填充
		const shortKey = 'short';
		const sidAesShort = new AesId(shortKey);
		const content = 'test content';
		const sid = sidAesShort.encrypt(content);
		expect(sidAesShort.decrypt(sid)).to.be(content);

		// aes key 超过32字节会被截断
		const longKey = 'a'.repeat(64);
		const sidAesLong = new AesId(longKey);
		const sid2 = sidAesLong.encrypt(content);
		expect(sidAesLong.decrypt(sid2)).to.be(content);
	});


	describe('#version', () => {
		const content = 'test content';
		const sidAes1 = new AesId([
			{version: 0, aes: 'test 123'},
			{version: 3, aes: 'test 1234'},
		]);
		const sidAes2 = new AesId([
			{version: 3, aes: 'test 1234'},
			{version: 0, aes: 'test 123'},
		]);

		it('#getDecryptAesVersion', () => {
			let sid = sidAes1.encrypt(content);
			expect(sidAes1.getDecryptAesVersion(sid)).to.be(3);

			sid = sidAes2.encrypt(content);
			expect(sidAes2.getDecryptAesVersion(sid)).to.be(0);
		});


		it('#use last', () => {
			const sid = sidAes1.encrypt(content);
			expect(sidAes1.decrypt(sid)).to.be(content);
			expect(sidAes2.decrypt(sid)).to.be(content);
		});
	});

	describe('#encrypt data types', () => {
		const sidAes = new AesId('test123');

		it('#empty string', () => {
			const sid = sidAes.encrypt('');
			expect(sidAes.decrypt(sid)).to.be('');
		});

		it('#buffer data', () => {
			const bufData = Buffer.from('buffer content');
			const sid = sidAes.encrypt(bufData);
			expect(sidAes.decrypt(sid)).to.be('buffer content');
			expect(sidAes.decryptToBuffer(sid).toString()).to.be('buffer content');
		});

		it('#number data', () => {
			const sid = sidAes.encrypt(12345);
			expect(sidAes.decrypt(sid)).to.be('12345');
		});

		it('#special characters', () => {
			const emoji = '😀😃😄';
			const sid1 = sidAes.encrypt(emoji);
			expect(sidAes.decrypt(sid1)).to.be(emoji);

			const chinese = '中文测试';
			const sid2 = sidAes.encrypt(chinese);
			expect(sidAes.decrypt(sid2)).to.be(chinese);

			const special = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/';
			const sid3 = sidAes.encrypt(special);
			expect(sidAes.decrypt(sid3)).to.be(special);
		});

		it('#extended emoji characters', () => {
			// 基础表情符号
			const basicEmoji = '😀😃😄😁😆😅🤣😂🙂🙃😉😊😇';
			const sid1 = sidAes.encrypt(basicEmoji);
			expect(sidAes.decrypt(sid1)).to.be(basicEmoji);

			// 手势和身体部位
			const gestureEmoji = '👋🤚🖐✋🖖👌🤌🤏✌️🤞🤟🤘🤙👈👉👆🖕👇☝️👍👎✊👊🤛🤜👏🙌🤲🤝🙏';
			const sid2 = sidAes.encrypt(gestureEmoji);
			expect(sidAes.decrypt(sid2)).to.be(gestureEmoji);

			// 动物和自然
			const animalEmoji = '🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🙈🙉🙊🐒🐔🐧🐦🐤🐣🐥🦆🦅🦉🦇🐺🐗🐴🦄🐝🐛🦋🐌🐞🐜🦟🦗🕷🕸🦂🐢🐍🦎🦖🦕🐙🦑🦐🦞🦀🐡🐠🐟🐬🐳🐋🦈🐊🐅🐆🦓🦍🦧🐘🦛🦏🐪🐫🦒🦘🐃🐂🐄🐎🐖🐏🐑🦙🐐🦌🐕🐩🦮🐕‍🦺🐈🐓🦃🦚🦜🦢🦩🕊🐇🦝🦨🦡🦦🦥🐁🐀🐿🦔';
			const sid3 = sidAes.encrypt(animalEmoji);
			expect(sidAes.decrypt(sid3)).to.be(animalEmoji);

			// 食物和饮料
			const foodEmoji = '🍎🍏🍊🍋🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🍅🍆🥑🥦🥬🥒🌶🫑🌽🥕🫒🧄🧅🥔🍠🥐🥯🍞🥖🥨🧀🥚🍳🧈🥞🧇🥓🥩🍗🍖🦴🌭🍔🍟🍕🫓🥪🥙🧆🌮🌯🫔🥗🥘🫕🥫🍝🍜🍲🍛🍣🍱🥟🦪🍤🍙🍚🍘🍥🥠🥮🍢🍡🍧🍨🍦🥧🧁🍰🎂🍮🍭🍬🍫🍿🍩🍪🌰🥜';
			const sid4 = sidAes.encrypt(foodEmoji);
			expect(sidAes.decrypt(sid4)).to.be(foodEmoji);

			// 旗帜
			const flagEmoji = '🇨🇳🇺🇸🇬🇧🇯🇵🇰🇷🇫🇷🇩🇪🇮🇹🇪🇸🇷🇺🇧🇷🇮🇳🇦🇺🇨🇦';
			const sid5 = sidAes.encrypt(flagEmoji);
			expect(sidAes.decrypt(sid5)).to.be(flagEmoji);

			// 肤色变体
			const skinToneEmoji = '👋🏻👋🏼👋🏽👋🏾👋🏿👍🏻👍🏼👍🏽👍🏾👍🏿';
			const sid6 = sidAes.encrypt(skinToneEmoji);
			expect(sidAes.decrypt(sid6)).to.be(skinToneEmoji);

			// 组合Emoji（ZWJ序列）
			const zwjEmoji = '👨‍👩‍👧‍👦👨‍💻👩‍🔬👨‍🎨👩‍🚀👨‍🚒👩‍⚕️👨‍🌾👩‍🏫👨‍🍳👩‍🎤';
			const sid7 = sidAes.encrypt(zwjEmoji);
			expect(sidAes.decrypt(sid7)).to.be(zwjEmoji);

			// 符号和图标
			const symbolEmoji = '❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝💟☮️✝️☪️🕉☸️✡️🔯🕎☯️☦️🛐⛎♈♉♊♋♌♍♎♏♐♑♒♓🆔⚛️🉑☢️☣️📴📳🈶🈚🈸🈺🈷️✴️🆚💮🉐㊙️㊗️🈴🈵🈹🈲🅰️🅱️🆎🆑🅾️🆘❌⭕🛑⛔📛🚫💯💢♨️🚷🚯🚳🚱🔞📵🚭❗❕❓❔‼️⁉️🔅🔆〽️⚠️🚸🔱⚜️🔰♻️✅🈯💹❇️✳️❎🌐💠Ⓜ️🌀💤🏧🚾♿🅿️🈳🈂️🛂🛃🛄🛅🚹🚺🚼⚧🚻🚮🎦📶🈁🔣ℹ️🔤🔡🔠🆖🆗🆙🆒🆕🆓0️⃣1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣9️⃣🔟';
			const sid8 = sidAes.encrypt(symbolEmoji);
			expect(sidAes.decrypt(sid8)).to.be(symbolEmoji);
		});

		it('#extended chinese characters', () => {
			// 简体中文
			const simplifiedChinese = '这是一段简体中文测试内容，包含各种常用汉字';
			const sid1 = sidAes.encrypt(simplifiedChinese);
			expect(sidAes.decrypt(sid1)).to.be(simplifiedChinese);

			// 繁体中文
			const traditionalChinese = '這是一段繁體中文測試內容，包含各種常用漢字。';
			const sid2 = sidAes.encrypt(traditionalChinese);
			expect(sidAes.decrypt(sid2)).to.be(traditionalChinese);

			// 生僻字
			const rareCharacters = '龘靐齉爨麤龗灪龖厵靊龗齾爩';
			const sid3 = sidAes.encrypt(rareCharacters);
			expect(sidAes.decrypt(sid3)).to.be(rareCharacters);

			// 中文标点符号
			const chinesePunctuation = '，。！？；：""\'\'（）【】《》、·…—';
			const sid4 = sidAes.encrypt(chinesePunctuation);
			expect(sidAes.decrypt(sid4)).to.be(chinesePunctuation);

			// 中文数字和单位
			const chineseNumbers = '一二三四五六七八九十百千万亿兆零壹贰叁肆伍陆柒捌玖拾佰仟萬億';
			const sid5 = sidAes.encrypt(chineseNumbers);
			expect(sidAes.decrypt(sid5)).to.be(chineseNumbers);

			// 中文成语和诗词
			const chineseIdioms = '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。';
			const sid6 = sidAes.encrypt(chineseIdioms);
			expect(sidAes.decrypt(sid6)).to.be(chineseIdioms);

			// 日文假名
			const japanese = 'ひらがな：あいうえお カタカナ：アイウエオ 漢字：日本語';
			const sid7 = sidAes.encrypt(japanese);
			expect(sidAes.decrypt(sid7)).to.be(japanese);

			// 韩文
			const korean = '한글 테스트: 안녕하세요 감사합니다';
			const sid8 = sidAes.encrypt(korean);
			expect(sidAes.decrypt(sid8)).to.be(korean);

			// 其他亚洲语言
			const thai = 'ภาษาไทย: สวัสดีครับ';
			const sid9 = sidAes.encrypt(thai);
			expect(sidAes.decrypt(sid9)).to.be(thai);

			const arabic = 'العربية: مرحبا';
			const sid10 = sidAes.encrypt(arabic);
			expect(sidAes.decrypt(sid10)).to.be(arabic);

			const hebrew = 'עברית: שלום';
			const sid11 = sidAes.encrypt(hebrew);
			expect(sidAes.decrypt(sid11)).to.be(hebrew);
		});

		it('#mixed content with emoji and chinese', () => {
			// 中文+Emoji混合
			const mixed1 = '今天天气真好😊心情很棒👍';
			const sid1 = sidAes.encrypt(mixed1);
			expect(sidAes.decrypt(sid1)).to.be(mixed1);

			// 英文+中文+Emoji+数字混合
			const mixed2 = 'Hello世界🌍! 2024年新年快乐🎉🎊 Happy New Year!';
			const sid2 = sidAes.encrypt(mixed2);
			expect(sidAes.decrypt(sid2)).to.be(mixed2);

			// 复杂混合场景
			const mixed3 = '用户👤ID：12345，昵称：小明😀，等级⭐⭐⭐⭐⭐，积分💰：9999分';
			const sid3 = sidAes.encrypt(mixed3);
			expect(sidAes.decrypt(sid3)).to.be(mixed3);

			// 多语言混合
			const mixed4 = 'English中文日本語한글ภาษาไทยالعربيةעברית😀🌍🎉';
			const sid4 = sidAes.encrypt(mixed4);
			expect(sidAes.decrypt(sid4)).to.be(mixed4);

			// 表情+文字描述
			const mixed5 = '😀笑脸 😢哭泣 😡生气 😍喜欢 🤔思考 💪加油 👏鼓掌 🙏感谢';
			const sid5 = sidAes.encrypt(mixed5);
			expect(sidAes.decrypt(sid5)).to.be(mixed5);
		});

		it('#special unicode characters', () => {
			// 零宽字符
			const zeroWidth = 'test\u200Bword\u200Ctest\u200Dtest';
			const sid1 = sidAes.encrypt(zeroWidth);
			expect(sidAes.decrypt(sid1)).to.be(zeroWidth);

			// 组合字符
			const combining = 'é̀ñ̃ü̈'; // 使用组合变音符号
			const sid2 = sidAes.encrypt(combining);
			expect(sidAes.decrypt(sid2)).to.be(combining);

			// 数学符号
			const mathSymbols = '∑∫∂∇√∞≈≠≤≥±×÷∈∉⊂⊃∪∩∧∨¬∃';
			const sid3 = sidAes.encrypt(mathSymbols);
			expect(sidAes.decrypt(sid3)).to.be(mathSymbols);

			// 货币符号
			const currencySymbols = '¥€£$¢₹₽₩₪₫฿';
			const sid4 = sidAes.encrypt(currencySymbols);
			expect(sidAes.decrypt(sid4)).to.be(currencySymbols);

			// 箭头符号
			const arrows = '←↑→↓↔↕⇐⇑⇒⇓⇔⇕⇖⇗⇘⇙';
			const sid5 = sidAes.encrypt(arrows);
			expect(sidAes.decrypt(sid5)).to.be(arrows);

			// 制表符和换行符
			const whitespace = 'line1\nline2\tcolumn2\rline3';
			const sid6 = sidAes.encrypt(whitespace);
			expect(sidAes.decrypt(sid6)).to.be(whitespace);
		});

		it('#large data', () => {
			const largeData = 'a'.repeat(10000);
			const sid = sidAes.encrypt(largeData);
			expect(sidAes.decrypt(sid)).to.be(largeData);
		});
	});

	describe('#decrypt error handling', () => {
		const sidAes = new AesId([{ version: 1, aes: 'test123' }]);

		it('#invalid base64', () => {
			expect(() => {
				sidAes.decrypt('invalid!@#$%');
			}).to.throwError();
		});

		it('#sid too short', () => {
			expect(() => {
				sidAes.decrypt('YWJj'); // 'abc' in base64, too short
			}).to.throwError();
		});

		it('#invalid aes version', () => {
			const sidAes2 = new AesId([{ version: 2, aes: 'test456' }]);
			const sid = sidAes2.encrypt('test');

			expect(() => {
				sidAes.decrypt(sid);
			}).to.throwError(err => {
				expect(err.message).to.be('BUSINESS_AES_KEY MISS');
			});
		});

		it('#corrupted encrypted data', () => {
			const sid = sidAes.encrypt('test');
			const buf = Buffer.from(sid, 'base64');
			// 修改加密数据
			buf[buf.length - 1] = buf[buf.length - 1] ^ 0xFF;
			const corruptedSid = buf.toString('base64');

			expect(() => {
				sidAes.decrypt(corruptedSid);
			}).to.throwError();
		});

		it('#buffer type sid', () => {
			const content = 'test content';
			const sid = sidAes.encrypt(content);
			const sidBuffer = Buffer.from(sid, 'base64');
			expect(sidAes.decrypt(sidBuffer)).to.be(content);
		});
	});

	describe('#decryptToBuffer', () => {
		const sidAes = new AesId('test123');

		it('#empty content', () => {
			const sid = sidAes.encrypt('');
			const buf = sidAes.decryptToBuffer(sid);
			expect(buf).to.be.an(Buffer);
			expect(buf.length).to.be(0);
		});

		it('#binary data', () => {
			const binaryData = Buffer.from([0x00, 0x01, 0x02, 0xFF, 0xFE]);
			const sid = sidAes.encrypt(binaryData);
			const result = sidAes.decryptToBuffer(sid);
			expect(result).to.eql(binaryData);
		});
	});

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
