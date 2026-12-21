const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withShortAndroidObjects(config) {
  return withAppBuildGradle(config, (config) => {
    const cmakeArguments = 'arguments "-DCMAKE_OBJECT_PATH_MAX=240"';
    if (!config.modResults.contents.includes(cmakeArguments)) {
      // Hash long CMake object paths before Ninja reaches the Windows path limit.
      config.modResults.contents += `
android {
    if (System.getProperty("os.name").startsWith("Windows")) {
        // Keep the staging path short enough for CMake to hash dependency object names.
        def stagingName = "sleep-cxx-" + rootProject.projectDir.absolutePath.hashCode().toString()
        externalNativeBuild {
            cmake {
                buildStagingDirectory new File(System.getProperty("java.io.tmpdir"), stagingName)
            }
        }
    }
    defaultConfig {
        externalNativeBuild {
            cmake {
                if (System.getProperty("os.name").startsWith("Windows")) {
                    ${cmakeArguments}
                }
            }
        }
    }
}
`;
    }
    return config;
  });
};
