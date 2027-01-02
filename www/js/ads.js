(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  /**
   * Google AdMob Native Bridge (Banner + Rewarded Video for Joker)
   * Powered by Capacitor `@capacitor-community/admob` v6.
   *
   * IMPORTANT:
   *   - Keep `testingMode: true` during TestFlight / development so clicking your own ads
   *     never triggers AdMob invalid-traffic policy violations.
   *   - Switch `testingMode: false` right before final App Store public release!
   */
  const AD_CONFIG = {
    enabled: true,
    testingMode: true,
    iosAppId: 'ca-app-pub-1664884713606271~7763684067',
    iosBannerId: 'ca-app-pub-1664884713606271/8909244774',
    iosRewardedId: 'ca-app-pub-1664884713606271/5290186084',
    androidBannerId: 'ca-app-pub-3940256099942544/6300978111',
    androidRewardedId: 'ca-app-pub-3940256099942544/5224354917',
  };

  function AdManager() {
    this.initialized = false;
    this.bannerVisible = false;
    this.nativeActive = false;
    this.rewardedLoaded = false;
    this.rewardedBusy = false;
    this.npa = false; // Non-Personalized Ads flag when user declines Apple ATT
    this.slots = [];
  }

  AdManager.prototype._getPlugin = function () {
    try {
      const cap = global.Capacitor;
      if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return null;
      return (cap.Plugins && cap.Plugins.AdMob) || null;
    } catch (e) {
      return null;
    }
  };

  AdManager.prototype._getPlatform = function () {
    try {
      const cap = global.Capacitor;
      return cap && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'ios';
    } catch (e) {
      return 'ios';
    }
  };

  AdManager.prototype._markSlotsNative = function (isNative) {
    this.nativeActive = !!isNative;
    for (let i = 0; i < this.slots.length; i++) {
      if (this.slots[i]) {
        this.slots[i].classList.toggle('ad-native-active', this.nativeActive);
      }
    }
  };

  AdManager.prototype.isRewardedReadyToUse = function () {
    return !!(AD_CONFIG.enabled && this.initialized && this._getPlugin());
  };

  AdManager.prototype.init = function () {
    this.slots = [
      document.getElementById('ad-banner-home'),
      document.getElementById('ad-banner-game'),
    ].filter(Boolean);

    if (!AD_CONFIG.enabled) {
      this._markSlotsNative(false);
      return Promise.resolve(false);
    }

    const plugin = this._getPlugin();
    if (!plugin || typeof plugin.initialize !== 'function') {
      this._markSlotsNative(false);
      return Promise.resolve(false);
    }

    const self = this;

    // Delay ATT slightly (~700ms) so iOS UIWindowScene is guaranteed foregroundActive before showing the prompt
    return new Promise(function (resolve) {
      setTimeout(resolve, 700);
    })
      .then(function () {
        if (typeof plugin.requestTrackingAuthorization === 'function') {
          return plugin.requestTrackingAuthorization().catch(function () {});
        }
        return null;
      })
      .then(function () {
        if (typeof plugin.trackingAuthorizationStatus === 'function') {
          return plugin
            .trackingAuthorizationStatus()
            .then(function (res) {
              if (res && res.status && res.status !== 'authorized') {
                self.npa = true;
              }
            })
            .catch(function () {});
        }
        return null;
      })
      .then(function () {
        return plugin.initialize({
          initializeForTesting: !!AD_CONFIG.testingMode,
        });
      })
      .then(function () {
        self.initialized = true;
        self.prepareRewardedJoker();
        return self.showBanner();
      })
      .catch(function () {
        self._markSlotsNative(false);
        return false;
      });
  };

  AdManager.prototype.showBanner = function () {
    if (!AD_CONFIG.enabled || !this.initialized || this.bannerVisible) {
      return Promise.resolve(false);
    }
    const plugin = this._getPlugin();
    if (!plugin || typeof plugin.showBanner !== 'function') return Promise.resolve(false);

    const self = this;
    const adId = this._getPlatform() === 'android' ? AD_CONFIG.androidBannerId : AD_CONFIG.iosBannerId;

    return plugin
      .showBanner({
        adId: adId,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 0,
        isTesting: !!AD_CONFIG.testingMode,
        npa: !!this.npa,
      })
      .then(function () {
        self.bannerVisible = true;
        self._markSlotsNative(true);
        return true;
      })
      .catch(function () {
        self._markSlotsNative(false);
        return false;
      });
  };

  AdManager.prototype.hideBanner = function () {
    if (!this.bannerVisible) return Promise.resolve(false);
    const plugin = this._getPlugin();
    if (!plugin || typeof plugin.hideBanner !== 'function') return Promise.resolve(false);

    const self = this;
    return plugin
      .hideBanner()
      .then(function () {
        self.bannerVisible = false;
        self._markSlotsNative(false);
        return true;
      })
      .catch(function () {
        return false;
      });
  };

  /**
   * Preloads the Rewarded Video Ad in the background so tapping "+1 Joker" opens instantly.
   */
  AdManager.prototype.prepareRewardedJoker = function () {
    if (!AD_CONFIG.enabled || !this.initialized) return Promise.resolve(false);
    const plugin = this._getPlugin();
    if (!plugin || typeof plugin.prepareRewardVideoAd !== 'function') return Promise.resolve(false);

    const self = this;
    const adId = this._getPlatform() === 'android' ? AD_CONFIG.androidRewardedId : AD_CONFIG.iosRewardedId;

    return plugin
      .prepareRewardVideoAd({
        adId: adId,
        isTesting: !!AD_CONFIG.testingMode,
        npa: !!this.npa,
      })
      .then(function () {
        self.rewardedLoaded = true;
        return true;
      })
      .catch(function () {
        self.rewardedLoaded = false;
        return false;
      });
  };

  /**
   * Shows a Rewarded Video Ad and resolves with `{ rewarded: true }` ONLY if the player completes the ad.
   * When running in browser / local preview, returns `{ rewarded: false, mode: 'preview' }`.
   */
  AdManager.prototype.showRewardedJoker = function () {
    if (!this.isRewardedReadyToUse()) {
      return Promise.resolve({ rewarded: false, mode: 'preview', reason: 'not_configured' });
    }
    if (this.rewardedBusy) {
      return Promise.resolve({ rewarded: false, mode: 'admob', reason: 'busy' });
    }

    const plugin = this._getPlugin();
    if (!plugin || typeof plugin.showRewardVideoAd !== 'function') {
      return Promise.resolve({ rewarded: false, mode: 'preview', reason: 'no_plugin' });
    }

    const self = this;
    this.rewardedBusy = true;

    const ensurePrepared = this.rewardedLoaded ? Promise.resolve(true) : this.prepareRewardedJoker();
    return ensurePrepared
      .then(function (ok) {
        if (!ok) {
          self.rewardedBusy = false;
          return { rewarded: false, mode: 'admob', reason: 'load_failed' };
        }
        return plugin.showRewardVideoAd().then(
          function (rewardItem) {
            self.rewardedLoaded = false;
            self.rewardedBusy = false;
            self.prepareRewardedJoker();
            const earned = !!(rewardItem && (rewardItem.amount > 0 || rewardItem.type));
            return { rewarded: earned, mode: 'admob', rewardItem: rewardItem || null };
          },
          function () {
            self.rewardedLoaded = false;
            self.rewardedBusy = false;
            self.prepareRewardedJoker();
            return { rewarded: false, mode: 'admob', reason: 'dismissed' };
          }
        );
      })
      .catch(function () {
        self.rewardedBusy = false;
        return { rewarded: false, mode: 'admob', reason: 'error' };
      });
  };

  BlockBlast.AD_CONFIG = AD_CONFIG;
  BlockBlast.AdManager = AdManager;
})(window);
