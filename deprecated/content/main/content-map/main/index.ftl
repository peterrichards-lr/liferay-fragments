[#-- Site URL prefix (for example /web/guest) for default display page links. --]
[#assign siteUrl = ""]
[#if themeDisplay?? && themeDisplay.getScopeGroup()??]
  [#assign siteUrl = themeDisplay.getPathFriendlyURLPublic() + themeDisplay.getScopeGroup().getFriendlyURL()]
[/#if]
<div
  class="container-fluid container-fluid-max-xl content-map"
  data-site-url="${siteUrl?html}"
>
  <div class="content-map-notice" hidden></div>
  <div class="content-map-canvas">
    <span
      aria-hidden="true"
      class="content-map-loading loading-animation-squares loading-animation-primary loading-animation-md"
    ></span>
    <div class="lfr-map" style="visibility: hidden"></div>
  </div>
</div>
