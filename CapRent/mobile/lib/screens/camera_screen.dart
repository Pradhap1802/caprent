import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_spinkit/flutter_spinkit.dart';

class CameraCaptureScreen extends StatefulWidget {
  const CameraCaptureScreen({super.key});

  @override
  State<CameraCaptureScreen> createState() => _CameraCaptureScreenState();
}

class _CameraCaptureScreenState extends State<CameraCaptureScreen> {
  bool _isRecording = false;
  int _secondsRecorded = 0;
  Timer? _timer;
  String _assistantVoiceMessage = "Ready to record. Speak naturally to capture assets.";
  
  // Simulated object detection bounding box
  bool _showBoundingBox = false;
  String _detectedObjectName = "";
  double _detectedObjectConf = 0.0;

  final List<Map<String, dynamic>> _capturedLiveCards = [];

  void _toggleRecording() {
    if (_isRecording) {
      _stopRecording();
    } else {
      _startRecording();
    }
  }

  void _startRecording() {
    setState(() {
      _isRecording = true;
      _secondsRecorded = 0;
      _assistantVoiceMessage = "Listening... Record the asset and dictate details.";
      _capturedLiveCards.clear();
      _showBoundingBox = false;
    });

    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      setState(() {
        _secondsRecorded++;
      });

      // Simulate AI object detection sequence
      if (_secondsRecorded == 3) {
        setState(() {
          _showBoundingBox = true;
          _detectedObjectName = "Ergonomic Office Chair";
          _detectedObjectConf = 0.94;
          _assistantVoiceMessage = "Detected: Chair. Dictate quantity and price.";
        });
      } else if (_secondsRecorded == 7) {
        setState(() {
          _capturedLiveCards.insert(0, {
            "name": "Herman Miller Office Chair",
            "condition": "Good",
            "quantity": 25,
            "price": "Rs. 1,000 / day",
            "purity": "N/A",
            "weight": "15 kg",
            "isComplete": true,
          });
          _showBoundingBox = false;
          _assistantVoiceMessage = "Asset added! Quantity: 25. Price: 1,000.";
        });
      } else if (_secondsRecorded == 11) {
        setState(() {
          _showBoundingBox = true;
          _detectedObjectName = "Gold Necklace";
          _detectedObjectConf = 0.98;
          _assistantVoiceMessage = "Detected: Bridal Necklace. Dictate purity and weight.";
        });
      } else if (_secondsRecorded == 15) {
        setState(() {
          _capturedLiveCards.insert(0, {
            "name": "Gold Bridal Necklace",
            "condition": "New",
            "quantity": 1,
            "price": "Rs. 5,000 / day",
            "purity": "22 Karat",
            "weight": "48 grams",
            "isComplete": false, // Missing price verification or custom label
            "errorMsg": "❌ Quantity and weight detected. Price missing.",
          });
          _assistantVoiceMessage = "Gold necklace added. Price is missing.";
        });
      }
    });
  }

  void _stopRecording() {
    _timer?.cancel();
    setState(() {
      _isRecording = false;
      _showBoundingBox = false;
      _assistantVoiceMessage = "Recording completed. Total assets captured: ${_capturedLiveCards.length}.";
    });
  }

  String _formatDuration(int totalSeconds) {
    final int minutes = totalSeconds ~/ 60;
    final int seconds = totalSeconds % 60;
    return '${minutes.toString().padLeft(2, '0')}:${seconds.toString().padLeft(2, '0')}';
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      body: Stack(
        children: [
          // 1. Camera Viewport / Bounding box simulation container
          Container(
            color: Colors.black,
            width: double.infinity,
            height: double.infinity,
            child: Stack(
              alignment: Alignment.center,
              children: [
                // Simulated camera view with dynamic mesh grids
                Positioned.fill(
                  child: Opacity(
                    opacity: 0.25,
                    child: Image.network(
                      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=1024',
                      fit: BoxFit.cover,
                      errorBuilder: (c, o, s) => Container(color: Colors.grey[900]),
                    ),
                  ),
                ),

                // Simulated Bounding Box Bounding overlay
                if (_showBoundingBox)
                  Positioned(
                    top: 180,
                    left: 60,
                    right: 60,
                    bottom: 260,
                    child: Container(
                      decoration: BoxDecoration(
                        border: Border.all(color: const Color(0xFFDD0985), width: 2.5),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Stack(
                        children: [
                          Positioned(
                            top: 8,
                            left: 8,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, py: 4),
                              decoration: BoxDecoration(
                                color: const Color(0xFFDD0985),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                '$_detectedObjectName (${(_detectedObjectConf * 100).toStringAsFixed(0)}%)',
                                style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                
                if (!_isRecording)
                  Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.video_camera_back_outlined, size: 64, color: Colors.white.withOpacity(0.4)),
                      const SizedBox(height: 12),
                      const Text(
                        "Tap Record to Start Session",
                        style: TextStyle(color: Colors.white70, fontSize: 14, fontWeight: FontWeight.w500),
                      ),
                    ],
                  ),
              ],
            ),
          ),

          // 2. Real-time Status Overlay / Assistant Prompts
          Positioned(
            top: 50,
            left: 16,
            right: 16,
            child: Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF131026).withOpacity(0.85),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.white10),
              ),
              child: Row(
                children: [
                  const Icon(Icons.support_agent_rounded, color: Color(0xFFDD0985)),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      _assistantVoiceMessage,
                      style: const TextStyle(color: Colors.white, fontSize: 12, height: 1.4),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // 3. Slide-up Dashboard Cards (Live validated queue)
          if (_capturedLiveCards.isNotEmpty)
            Positioned(
              bottom: 180,
              left: 16,
              right: 16,
              height: 120,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: _capturedLiveCards.length,
                itemBuilder: (context, index) {
                  final card = _capturedLiveCards[index];
                  final isComplete = card["isComplete"] as bool;

                  return Container(
                    width: 240,
                    margin: const EdgeInsets.only(right: 12),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF131026).withOpacity(0.95),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: isComplete ? Colors.green.withOpacity(0.3) : Colors.red.withOpacity(0.3),
                        width: 1.5,
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.between,
                          children: [
                            Expanded(
                              child: Text(
                                card["name"],
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, py: 2),
                              decoration: BoxDecoration(
                                color: isComplete ? Colors.green.withOpacity(0.15) : Colors.red.withOpacity(0.15),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                card["condition"],
                                style: TextStyle(
                                  color: isComplete ? Colors.green : Colors.red,
                                  fontSize: 9,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ],
                        ),
                        Text(
                          "Qty: ${card["quantity"]} • Price: ${card["price"]}",
                          style: const TextStyle(color: Colors.white70, fontSize: 11),
                        ),
                        if (!isComplete)
                          Text(
                            card["errorMsg"],
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(color: Colors.redAccent, fontSize: 9),
                          )
                        else
                          const Row(
                            children: [
                              Icon(Icons.check_circle_outline, color: Colors.green, size: 12),
                              SizedBox(width: 4),
                              Text("All inputs recognized", style: TextStyle(color: Colors.green, fontSize: 9)),
                            ],
                          ),
                      ],
                    ),
                  );
                },
              ),
            ),

          // 4. Recording Controller Bar (Wave, Timer, record)
          Positioned(
            bottom: 24,
            left: 16,
            right: 16,
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 20),
              decoration: BoxDecoration(
                color: const Color(0xFF131026).withOpacity(0.95),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: Colors.white10),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.between,
                children: [
                  // Timer & Continuous Info
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        _isRecording ? "CAPTURE LIVE" : "CAMERA IDLE",
                        style: TextStyle(
                          color: _isRecording ? const Color(0xFFDD0985) : Colors.grey,
                          fontSize: 9,
                          letterSpacing: 1.5,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _formatDuration(_secondsRecorded),
                        style: const TextStyle(fontFamily: 'Courier', fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),

                  // Simulated Wave animation
                  if (_isRecording)
                    const Expanded(
                      child: Padding(
                        padding: EdgeInsets.symmetric(horizontal: 16.0),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            SpinKitWave(
                              color: Color(0xFF7C277D),
                              size: 24,
                              type: SpinKitWaveType.center,
                            ),
                          ],
                        ),
                      ),
                    )
                  else
                    const Spacer(),

                  // Floating Circle Camera Trigger
                  GestureDetector(
                    onTap: _toggleRecording,
                    child: Container(
                      width: 56,
                      height: 56,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFFDD0985).withOpacity(0.4),
                            blurRadius: 15,
                            spreadRadius: 2,
                          )
                        ],
                      ),
                      child: Center(
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          width: _isRecording ? 20 : 28,
                          height: _isRecording ? 20 : 28,
                          decoration: BoxDecoration(
                            color: const Color(0xFFDD0985),
                            borderRadius: BorderRadius.circular(_isRecording ? 4 : 14),
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
