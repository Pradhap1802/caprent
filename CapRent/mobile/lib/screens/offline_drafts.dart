import 'package:flutter/material.dart';

class OfflineDraftsScreen extends StatefulWidget {
  const OfflineDraftsScreen({super.key});

  @override
  State<OfflineDraftsScreen> createState() => _OfflineDraftsScreenState();
}

class _OfflineDraftsScreenState extends State<OfflineDraftsScreen> {
  final List<Map<String, dynamic>> _mockDrafts = [
    {
      "id": "ses-f89a2",
      "name": "Ground Floor Office Inspection",
      "date": "2026-06-25 15:44",
      "assetsCount": 14,
      "videoSize": "48.2 MB",
      "status": "Ready to Upload",
    },
    {
      "id": "ses-c28b1",
      "name": "Bridal Gold Inventory Batch",
      "date": "2026-06-26 10:12",
      "assetsCount": 8,
      "videoSize": "22.5 MB",
      "status": "Uploading (45%)",
    },
    {
      "id": "ses-e11d9",
      "name": "Conference Room Electronics",
      "date": "2026-06-26 12:30",
      "assetsCount": 5,
      "videoSize": "14.9 MB",
      "status": "Draft",
    }
  ];

  bool _isSyncingAll = false;

  void _syncSession(int index) {
    setState(() {
      _mockDrafts[index]["status"] = "Uploading (0%)";
    });

    // Simulate progress timer
    int progress = 0;
    Future.doWhile(() async {
      await Future.delayed(const Duration(milliseconds: 400));
      if (!mounted) return false;
      progress += 20;
      setState(() {
        if (progress >= 100) {
          _mockDrafts[index]["status"] = "Synced";
        } else {
          _mockDrafts[index]["status"] = "Uploading ($progress%)";
        }
      });
      return progress < 100;
    });
  }

  void _syncAll() async {
    setState(() {
      _isSyncingAll = true;
    });
    await Future.delayed(const Duration(seconds: 2));
    if (!mounted) return;
    setState(() {
      _isSyncingAll = false;
      for (var item in _mockDrafts) {
        item["status"] = "Synced";
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Offline Workspace', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
        backgroundColor: theme.colorScheme.background,
        elevation: 0,
        actions: [
          if (_mockDrafts.any((d) => d["status"] != "Synced"))
            Padding(
              padding: const EdgeInsets.only(right: 12.0),
              child: _isSyncingAll
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFDD0985)),
                    )
                  : IconButton(
                      icon: const Icon(Icons.sync_rounded, color: Color(0xFFDD0985)),
                      onPressed: _syncAll,
                      tooltip: "Sync All Drafts",
                    ),
            )
        ],
      ),
      body: Column(
        children: [
          // Storage Usage Banner
          Container(
            width: double.infinity,
            margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [const Color(0xFFDD0985).withOpacity(0.15), const Color(0xFF7C277D).withOpacity(0.15)],
              ),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFDD0985).withOpacity(0.2)),
            ),
            child: Row(
              children: [
                Icon(Icons.sd_storage_rounded, color: theme.colorScheme.primary),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        "Offline Storage Status",
                        style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
                      ),
                      SizedBox(height: 2),
                      Text(
                        "3 Drafts • 85.6 MB cached • Synced queue uploads in background",
                        style: TextStyle(color: Colors.white70, fontSize: 10),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Drafts List
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: _mockDrafts.length,
              itemBuilder: (context, index) {
                final draft = _mockDrafts[index];
                final status = draft["status"] as String;
                final isSynced = status == "Synced";
                final isUploading = status.startsWith("Uploading");

                return Dismissible(
                  key: Key(draft["id"]),
                  direction: DismissDirection.endToStart,
                  background: Container(
                    alignment: Alignment.centerRight,
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    color: Colors.red.withOpacity(0.15),
                    child: const Icon(Icons.delete_outline, color: Colors.red),
                  ),
                  onDismissed: (direction) {
                    setState(() {
                      _mockDrafts.removeAt(index);
                    });
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text("${draft['name']} deleted.")),
                    );
                  },
                  child: Card(
                    margin: const EdgeInsets.only(bottom: 12),
                    color: theme.brightness == Brightness.dark
                        ? const Color(0xFF131026)
                        : Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                      side: BorderSide(
                        color: theme.brightness == Brightness.dark
                            ? Colors.white.withOpacity(0.05)
                            : Colors.black.withOpacity(0.05),
                      ),
                    ),
                    elevation: 0,
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Row(
                        children: [
                          // Left Icon representation
                          Container(
                            width: 48,
                            height: 48,
                            decoration: BoxDecoration(
                              color: isSynced
                                  ? Colors.green.withOpacity(0.1)
                                  : isUploading
                                      ? Colors.blue.withOpacity(0.1)
                                      : const Color(0xFFDD0985).withOpacity(0.05),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Icon(
                              isSynced
                                  ? Icons.cloud_done_rounded
                                  : isUploading
                                      ? Icons.hourglass_top_rounded
                                      : Icons.video_library_rounded,
                              color: isSynced
                                  ? Colors.green
                                  : isUploading
                                      ? Colors.blue
                                      : const Color(0xFFDD0985),
                            ),
                          ),
                          const SizedBox(width: 14),

                          // Text Info
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  draft["name"],
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  "${draft['assetsCount']} assets • ${draft['videoSize']} • ${draft['date']}",
                                  style: const TextStyle(color: Colors.grey, fontSize: 10),
                                ),
                              ],
                            ),
                          ),

                          // Sync button trigger or loader
                          if (!isSynced && !isUploading)
                            ElevatedButton(
                              onPressed: () => _syncSession(index),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFFDD0985),
                                foregroundColor: Colors.white,
                                padding: const EdgeInsets.symmetric(horizontal: 14, py: 8),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                                elevation: 0,
                              ),
                              child: const Text("Sync", style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                            )
                          else if (isUploading)
                            Text(
                              status.replaceAll("Uploading ", ""),
                              style: const TextStyle(color: Colors.blue, fontSize: 11, fontWeight: FontWeight.bold),
                            )
                          else
                            const Icon(Icons.check_circle_rounded, color: Colors.green),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
