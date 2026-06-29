import 'package:flutter/material.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'screens/camera_screen.dart';
import 'screens/offline_drafts.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize offline drafts NoSQL Database
  await Hive.initFlutter();
  await Hive.openBox('asset_drafts');
  await Hive.openBox('settings');

  runApp(const RentAsstApp());
}

class RentAsstApp extends StatelessWidget {
  const RentAsstApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'RentAsst Asset Capture',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.dark, // Default to a gorgeous dark mode for camera usage
      darkTheme: ThemeData(
        brightness: Brightness.dark,
        primaryColor: const Color(0xFFDD0985), // RentAsst Pink
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFDD0985),
          secondary: Color(0xFF7C277D), // RentAsst Purple
          background: Color(0xFF060412), // RentAsst Dark
          surface: Color(0xFF131026),
        ),
        scaffoldBackgroundColor: const Color(0xFF060412),
        fontFamily: 'Inter',
        useMaterial3: true,
      ),
      theme: ThemeData(
        brightness: Brightness.light,
        primaryColor: const Color(0xFFDD0985),
        colorScheme: const ColorScheme.light(
          primary: Color(0xFFDD0985),
          secondary: Color(0xFF7C277D),
          background: Color(0xFFF8F8F8),
          surface: Colors.white,
        ),
        scaffoldBackgroundColor: const Color(0xFFF8F8F8),
        fontFamily: 'Inter',
        useMaterial3: true,
      ),
      home: const MainNavigationShell(),
    );
  }
}

class MainNavigationShell extends StatefulWidget {
  const MainNavigationShell({super.key});

  @override
  State<MainNavigationShell> createState() => _MainNavigationShellState();
}

class _MainNavigationShellState extends State<MainNavigationShell> {
  int _currentIndex = 0;
  
  final List<Widget> _screens = [
    const CameraCaptureScreen(),
    const OfflineDraftsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          border: Border(
            top: BorderSide(
              color: theme.brightness == Brightness.dark 
                  ? Colors.white10 
                  : Colors.black12,
              width: 0.5,
            ),
          ),
        ),
        child: BottomNavigationBar(
          currentIndex: _currentIndex,
          onTap: (index) => setState(() => _currentIndex = index),
          backgroundColor: theme.colorScheme.background,
          selectedItemColor: theme.colorScheme.primary,
          unselectedItemColor: Colors.grey,
          selectedLabelStyle: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11),
          unselectedLabelStyle: const TextStyle(fontSize: 11),
          type: BottomNavigationBarType.fixed,
          items: const [
            BottomNavigationBarItem(
              icon: Icon(Icons.camera_enhance_rounded),
              activeIcon: Icon(Icons.camera_enhance_rounded, color: Color(0xFFDD0985)),
              label: 'Capture',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.cloud_download_outlined),
              activeIcon: Icon(Icons.cloud_download_rounded, color: Color(0xFF7C277D)),
              label: 'Offline Drafts',
            ),
          ],
        ),
      ),
    );
  }
}
