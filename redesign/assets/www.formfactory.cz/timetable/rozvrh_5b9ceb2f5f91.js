$(window).load(function() {
	$('.eventlength').each(function(){
	  mn = $(this).text().split('-');
	  mn[0] = mn[0].split(':');
	  mn[1] = mn[1].split(':');
	  nm = [];
	  nm[0] = (mn[0][0]*60)+(mn[0][1]*1);
	  nm[1] = (mn[1][0]*60)+(mn[1][1]*1);
	  $(this).html(mn[0][0]+':'+mn[0][1]+' <span>('+(nm[1]-nm[0])+' min)</span>');
	});
	$('.event_name').each(function(){
	  text = $(this).text();
      if(text=="GYM"){
        $(this).parent().remove();
      }
	  text = text.replace("®️", " ");
	  $(this).text(text.replace("Les Mills", "LM"));
	});

	/* move sunday to under saturday */
	nedele = $('table.calendar_table tbody tr td:nth-child(7)').html();
	nadpisnedele = '<div class="event nedele '+($('table.calendar_table thead tr td:nth-child(7)').hasClass( "current" )?'current':'')+'"><span class="">Neděle</span><span>Sunday</span></div>';
	$('table.calendar_table tbody tr td:nth-child(6)').append( nadpisnedele );
	$('table.calendar_table tbody tr td:nth-child(6)').append( nedele );
	$('table.calendar_table tr td:nth-child(7)').remove();
});