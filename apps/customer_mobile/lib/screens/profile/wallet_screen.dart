import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../services/api_service.dart';
import '../../theme/app_theme.dart';

class WalletScreen extends StatefulWidget {
  const WalletScreen({super.key});

  @override
  State<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends State<WalletScreen> {
  bool _loading = true;
  double _balance = 0;
  String _vodafoneCash = '';
  String _instapay = '';
  List<dynamic> _topups = [];
  List<dynamic> _transactions = [];

  final _amountCtrl = TextEditingController();
  final _refCtrl = TextEditingController();
  String _method = 'VODAFONE_CASH';
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _loadWallet();
  }

  @override
  void dispose() {
    _amountCtrl.dispose();
    _refCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadWallet() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.getWallet();
      if (!mounted) return;
      setState(() {
        _balance = (data['balance'] as num?)?.toDouble() ?? 0.0;
        _vodafoneCash = (data['vodafone_cash_number'] ?? '').toString();
        _instapay = (data['instapay_address'] ?? '').toString();
        _topups = (data['topup_requests'] as List<dynamic>?) ?? [];
        _transactions = (data['transactions'] as List<dynamic>?) ?? [];
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _submitTopup() async {
    final amount = double.tryParse(_amountCtrl.text.trim());
    final ref = _refCtrl.text.trim();
    if (amount == null || amount < 10) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('أقل مبلغ للشحن هو 10 جنيه')),
      );
      return;
    }
    if (ref.length < 4) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('من فضلك أدخل رقم الموبايل المحوّل منه أو رقم العملية')),
      );
      return;
    }

    setState(() => _submitting = true);
    try {
      await ApiService.requestWalletTopup(
        amount: amount,
        method: _method,
        senderPhoneOrRef: ref,
      );
      _amountCtrl.clear();
      _refCtrl.clear();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('تم إرسال طلب الشحن! سيتم مراجعته وإضافة الرصيد قريباً'),
            backgroundColor: Colors.green,
          ),
        );
      }
      await _loadWallet();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString().replaceFirst('Exception: ', '')),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  void _copy(String text, String label) {
    Clipboard.setData(ClipboardData(text: text));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('تم نسخ $label')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: AppTheme.surface,
        title: const Text('محفظتي', style: TextStyle(fontFamily: 'Cairo')),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppTheme.primaryYellow))
          : RefreshIndicator(
              onRefresh: _loadWallet,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  // بطاقة الرصيد
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [Color(0xFF132B2A), Color(0xFF0B1A19)],
                      ),
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: const Color(0xFF26A69A).withAlpha(90)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'الرصيد المتاح',
                          style: TextStyle(
                            color: AppTheme.textGrey,
                            fontFamily: 'Cairo',
                            fontSize: 13,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${_balance.toStringAsFixed(2)} ج.م',
                          style: const TextStyle(
                            color: AppTheme.primaryYellow,
                            fontFamily: 'Cairo',
                            fontSize: 28,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // أرقام التحويل
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppTheme.surface,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'شحن المحفظة (فودافون كاش / إنستاباي)',
                          style: TextStyle(
                            color: AppTheme.textLight,
                            fontFamily: 'Cairo',
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                          ),
                        ),
                        const SizedBox(height: 8),
                        const Text(
                          'حوّل المبلغ على أحد الحسابات التالية ثم سجّل بيانات التحويل بالأسفل:',
                          style: TextStyle(
                            color: AppTheme.textGrey,
                            fontFamily: 'Cairo',
                            fontSize: 12,
                          ),
                        ),
                        const SizedBox(height: 12),
                        if (_vodafoneCash.isNotEmpty)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            title: const Text('فودافون كاش',
                                style: TextStyle(color: AppTheme.textGrey, fontSize: 12, fontFamily: 'Cairo')),
                            subtitle: Text(_vodafoneCash,
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                            trailing: IconButton(
                              icon: const Icon(Icons.copy, color: AppTheme.primaryYellow, size: 20),
                              onPressed: () => _copy(_vodafoneCash, 'رقم فودافون كاش'),
                            ),
                          ),
                        if (_instapay.isNotEmpty)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            title: const Text('إنستاباي (InstaPay)',
                                style: TextStyle(color: AppTheme.textGrey, fontSize: 12, fontFamily: 'Cairo')),
                            subtitle: Text(_instapay,
                                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                            trailing: IconButton(
                              icon: const Icon(Icons.copy, color: AppTheme.primaryYellow, size: 20),
                              onPressed: () => _copy(_instapay, 'عنوان إنستاباي'),
                            ),
                          ),
                        const Divider(color: Colors.white12),
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            Expanded(
                              child: ChoiceChip(
                                label: const Text('فودافون كاش', style: TextStyle(fontFamily: 'Cairo')),
                                selected: _method == 'VODAFONE_CASH',
                                onSelected: (_) => setState(() => _method = 'VODAFONE_CASH'),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: ChoiceChip(
                                label: const Text('إنستاباي', style: TextStyle(fontFamily: 'Cairo')),
                                selected: _method == 'INSTAPAY',
                                onSelected: (_) => setState(() => _method = 'INSTAPAY'),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _amountCtrl,
                          keyboardType: TextInputType.number,
                          style: const TextStyle(color: Colors.white),
                          decoration: const InputDecoration(
                            labelText: 'المبلغ المحوّل (ج.م)',
                            labelStyle: TextStyle(fontFamily: 'Cairo'),
                          ),
                        ),
                        const SizedBox(height: 10),
                        TextField(
                          controller: _refCtrl,
                          style: const TextStyle(color: Colors.white),
                          decoration: const InputDecoration(
                            labelText: 'رقم الموبايل المحوّل منه أو رقم العملية',
                            labelStyle: TextStyle(fontFamily: 'Cairo'),
                          ),
                        ),
                        const SizedBox(height: 14),
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            onPressed: _submitting ? null : _submitTopup,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFFD92D20),
                              padding: const EdgeInsets.symmetric(vertical: 14),
                            ),
                            child: _submitting
                                ? const SizedBox(
                                    width: 20,
                                    height: 20,
                                    child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                                  )
                                : const Text('إرسال طلب الشحن',
                                    style: TextStyle(fontFamily: 'Cairo', fontWeight: FontWeight.bold)),
                          ),
                        ),
                      ],
                    ),
                  ),

                  if (_topups.isNotEmpty) ...[
                    const SizedBox(height: 20),
                    const Text(
                      'طلبات الشحن الأخيرة',
                      style: TextStyle(
                        color: AppTheme.textLight,
                        fontFamily: 'Cairo',
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                      ),
                    ),
                    const SizedBox(height: 8),
                    ..._topups.map((t) {
                      final status = (t['status'] ?? 'PENDING').toString();
                      final color = status == 'APPROVED'
                          ? Colors.green
                          : status == 'REJECTED'
                              ? Colors.red
                              : Colors.amber;
                      final label = status == 'APPROVED'
                          ? 'تمت الموافقة'
                          : status == 'REJECTED'
                              ? 'مرفوض'
                              : 'قيد المراجعة';
                      return Card(
                        color: AppTheme.surface,
                        child: ListTile(
                          title: Text('${t['amount']} ج.م',
                              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                          subtitle: Text('${t['sender_phone_or_ref']}',
                              style: const TextStyle(color: AppTheme.textGrey, fontSize: 12)),
                          trailing: Text(label,
                              style: TextStyle(color: color, fontFamily: 'Cairo', fontWeight: FontWeight.bold, fontSize: 12)),
                        ),
                      );
                    }),
                  ],

                  if (_transactions.isNotEmpty) ...[
                    const SizedBox(height: 20),
                    const Text(
                      'سجل المعاملات',
                      style: TextStyle(
                        color: AppTheme.textLight,
                        fontFamily: 'Cairo',
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                      ),
                    ),
                    const SizedBox(height: 8),
                    ..._transactions.map((tx) {
                      final amt = double.tryParse((tx['amount'] ?? 0).toString()) ?? 0;
                      return Card(
                        color: AppTheme.surface,
                        child: ListTile(
                          title: Text((tx['description'] ?? '').toString(),
                              style: const TextStyle(color: Colors.white, fontSize: 13, fontFamily: 'Cairo')),
                          trailing: Text(
                            '${amt >= 0 ? '+' : ''}${amt.toStringAsFixed(2)} ج.م',
                            style: TextStyle(
                              color: amt >= 0 ? Colors.greenAccent : Colors.redAccent,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      );
                    }),
                  ],
                ],
              ),
            ),
    );
  }
}
