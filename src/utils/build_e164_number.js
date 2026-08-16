// { dial_code, local_number } biçimindeki bir numara objesini E.164'e
// çevirir (ör. { dial_code: '90', local_number: '5321112233' } ->
// '+905321112233'). Zaten '+' ile başlayan bir string verilirse olduğu gibi
// döner. Yetersiz girdide null döner — numarası olmayan bir hesabı ayırt
// etmek için (throw değil).
module.exports = ( number ) => {
	if(!number) return null;
	if(typeof number === 'string') return number.startsWith('+') ? number : null;

	const { dial_code, local_number } = number;
	if(!dial_code || !local_number) return null;

	const digits = `${dial_code}${local_number}`.replace(/[^\d]/g, '');
	if(!digits) return null;

	return `+${digits}`;
};
